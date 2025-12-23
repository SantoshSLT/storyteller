<?php

namespace App\Http\Controllers;

use App\Models\Subscription;
use App\Models\Payment;
use Illuminate\Http\Request;
use Stripe\Stripe;
use Stripe\Checkout\Session as StripeSession;
use Stripe\Webhook;

class SubscriptionController extends Controller
{
    protected array $plans = [
        'premium_monthly' => [
            'name' => 'Premium Monthly',
            'price_id' => '', // Set in config
            'amount' => 999, // $9.99 in cents
        ],
    ];

    public function __construct()
    {
        Stripe::setApiKey(config('services.stripe.secret'));
        
        // Get price ID from config
        $this->plans['premium_monthly']['price_id'] = config('services.stripe.premium_price_id', '');
    }

    /**
     * Get current subscription status.
     */
    public function status(Request $request)
    {
        $user = $request->user();
        $subscription = $user->activeSubscription;

        return response()->json([
            'subscription' => $subscription ? [
                'plan' => $subscription->plan,
                'status' => $subscription->status,
                'is_premium' => $subscription->isPremium(),
                'current_period_end' => $subscription->current_period_end?->toIso8601String(),
                'days_remaining' => $subscription->days_remaining,
                'is_canceled' => $subscription->isCanceled(),
            ] : [
                'plan' => 'free',
                'status' => 'active',
                'is_premium' => false,
            ],
        ]);
    }

    /**
     * Create checkout session.
     */
    public function checkout(Request $request)
    {
        $validated = $request->validate([
            'plan' => ['required', 'string', 'in:premium_monthly'],
        ]);

        $user = $request->user();
        $plan = $this->plans[$validated['plan']];

        if (empty($plan['price_id'])) {
            return response()->json([
                'message' => 'Stripe is not configured. Please set up Stripe price IDs.',
            ], 500);
        }

        try {
            // Get or create Stripe customer
            $subscription = $user->subscription;
            $customerId = $subscription?->stripe_customer_id;

            if (!$customerId) {
                $customer = \Stripe\Customer::create([
                    'email' => $user->email,
                    'metadata' => ['user_id' => $user->id],
                ]);
                $customerId = $customer->id;

                // Save customer ID
                if ($subscription) {
                    $subscription->update(['stripe_customer_id' => $customerId]);
                } else {
                    Subscription::create([
                        'user_id' => $user->id,
                        'stripe_customer_id' => $customerId,
                        'plan' => 'free',
                        'status' => 'active',
                    ]);
                }
            }

            // Create checkout session
            $session = StripeSession::create([
                'customer' => $customerId,
                'payment_method_types' => ['card'],
                'line_items' => [[
                    'price' => $plan['price_id'],
                    'quantity' => 1,
                ]],
                'mode' => 'subscription',
                'success_url' => config('app.url') . '/subscription/success?session_id={CHECKOUT_SESSION_ID}',
                'cancel_url' => config('app.url') . '/subscription?canceled=true',
                'metadata' => [
                    'user_id' => $user->id,
                    'plan' => $validated['plan'],
                ],
            ]);

            return response()->json([
                'checkout_url' => $session->url,
                'session_id' => $session->id,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to create checkout session: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Handle successful checkout.
     */
    public function success(Request $request)
    {
        $sessionId = $request->get('session_id');
        
        if (!$sessionId) {
            return redirect('/subscription?error=invalid_session');
        }

        try {
            $session = StripeSession::retrieve($sessionId);
            
            // Verify the session belongs to this user
            if ($session->metadata->user_id != $request->user()->id) {
                return redirect('/subscription?error=unauthorized');
            }

            // Update subscription (webhook will handle the actual update)
            return redirect('/subscription?success=true');

        } catch (\Exception $e) {
            return redirect('/subscription?error=verification_failed');
        }
    }

    /**
     * Cancel subscription.
     */
    public function cancel(Request $request)
    {
        $user = $request->user();
        $subscription = $user->activeSubscription;

        if (!$subscription || !$subscription->stripe_subscription_id) {
            return response()->json([
                'message' => 'No active subscription found',
            ], 400);
        }

        try {
            // Cancel at period end (user keeps access until then)
            \Stripe\Subscription::update($subscription->stripe_subscription_id, [
                'cancel_at_period_end' => true,
            ]);

            $subscription->update([
                'canceled_at' => now(),
            ]);

            return response()->json([
                'message' => 'Subscription will be canceled at the end of the billing period',
                'ends_at' => $subscription->current_period_end?->toIso8601String(),
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to cancel subscription: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Handle Stripe webhooks.
     */
    public function webhook(Request $request)
    {
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');
        $webhookSecret = config('services.stripe.webhook_secret');

        try {
            $event = Webhook::constructEvent($payload, $sigHeader, $webhookSecret);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Invalid signature'], 400);
        }

        switch ($event->type) {
            case 'checkout.session.completed':
                $this->handleCheckoutCompleted($event->data->object);
                break;
                
            case 'customer.subscription.updated':
                $this->handleSubscriptionUpdated($event->data->object);
                break;
                
            case 'customer.subscription.deleted':
                $this->handleSubscriptionDeleted($event->data->object);
                break;
                
            case 'invoice.payment_succeeded':
                $this->handlePaymentSucceeded($event->data->object);
                break;
                
            case 'invoice.payment_failed':
                $this->handlePaymentFailed($event->data->object);
                break;
        }

        return response()->json(['status' => 'success']);
    }

    protected function handleCheckoutCompleted($session)
    {
        $userId = $session->metadata->user_id ?? null;
        if (!$userId) return;

        $subscription = Subscription::where('user_id', $userId)->first();
        if (!$subscription) return;

        $stripeSubscription = \Stripe\Subscription::retrieve($session->subscription);

        $subscription->update([
            'stripe_subscription_id' => $session->subscription,
            'stripe_price_id' => $stripeSubscription->items->data[0]->price->id ?? null,
            'plan' => 'premium',
            'status' => 'active',
            'current_period_start' => \Carbon\Carbon::createFromTimestamp($stripeSubscription->current_period_start),
            'current_period_end' => \Carbon\Carbon::createFromTimestamp($stripeSubscription->current_period_end),
        ]);
    }

    protected function handleSubscriptionUpdated($stripeSubscription)
    {
        $subscription = Subscription::where('stripe_subscription_id', $stripeSubscription->id)->first();
        if (!$subscription) return;

        $status = match ($stripeSubscription->status) {
            'active' => 'active',
            'past_due' => 'past_due',
            'canceled' => 'canceled',
            'trialing' => 'trialing',
            default => $stripeSubscription->status,
        };

        $subscription->update([
            'status' => $status,
            'current_period_start' => \Carbon\Carbon::createFromTimestamp($stripeSubscription->current_period_start),
            'current_period_end' => \Carbon\Carbon::createFromTimestamp($stripeSubscription->current_period_end),
        ]);
    }

    protected function handleSubscriptionDeleted($stripeSubscription)
    {
        $subscription = Subscription::where('stripe_subscription_id', $stripeSubscription->id)->first();
        if (!$subscription) return;

        $subscription->update([
            'status' => 'canceled',
            'plan' => 'free',
        ]);
    }

    protected function handlePaymentSucceeded($invoice)
    {
        $subscription = Subscription::where('stripe_customer_id', $invoice->customer)->first();
        if (!$subscription) return;

        Payment::create([
            'user_id' => $subscription->user_id,
            'subscription_id' => $subscription->id,
            'stripe_payment_id' => $invoice->payment_intent,
            'amount' => $invoice->amount_paid,
            'currency' => strtoupper($invoice->currency),
            'status' => 'succeeded',
            'description' => $invoice->description ?? 'Subscription payment',
            'paid_at' => \Carbon\Carbon::createFromTimestamp($invoice->status_transitions->paid_at ?? time()),
        ]);
    }

    protected function handlePaymentFailed($invoice)
    {
        $subscription = Subscription::where('stripe_customer_id', $invoice->customer)->first();
        if (!$subscription) return;

        Payment::create([
            'user_id' => $subscription->user_id,
            'subscription_id' => $subscription->id,
            'stripe_payment_id' => $invoice->payment_intent,
            'amount' => $invoice->amount_due,
            'currency' => strtoupper($invoice->currency),
            'status' => 'failed',
            'description' => 'Payment failed',
        ]);

        $subscription->update(['status' => 'past_due']);
    }
}

