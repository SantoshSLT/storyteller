import React, { useState } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import { 
  Check, Crown, Sparkles, Star, BookOpen, Gamepad2, 
  Palette, Download, Infinity, Shield, ArrowRight
} from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import Mascot from '../../Components/Mascot';
import Button from '../../Components/Button';

const PlanFeature = ({ children, included = true }) => (
  <li className={`flex items-start gap-3 ${!included ? 'text-gray-400' : ''}`}>
    <div className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0
      ${included ? 'bg-mint-500 text-white' : 'bg-gray-200'}`}>
      {included ? <Check className="w-3 h-3" /> : <span className="w-2 h-2 bg-gray-400 rounded-full" />}
    </div>
    <span>{children}</span>
  </li>
);

const PlanCard = ({ 
  name, 
  price, 
  period, 
  description, 
  features, 
  isPopular, 
  isPremium,
  currentPlan,
  onSelect,
  loading,
}) => {
  const isCurrentPlan = currentPlan === name.toLowerCase();

  return (
    <div className={`relative bg-white rounded-4xl p-8 shadow-soft 
      ${isPopular ? 'ring-4 ring-lavender-500 scale-105' : 'border-2 border-gray-100'}
      ${isPremium ? 'bg-gradient-to-b from-white to-lavender-50' : ''}`}
    >
      {/* Popular Badge */}
      {isPopular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <span className="px-4 py-1.5 bg-gradient-to-r from-lavender-500 to-bubblegum-500 
                           text-white text-sm font-bold rounded-full shadow-lg flex items-center gap-1">
            <Star className="w-4 h-4 fill-white" />
            Most Popular
          </span>
        </div>
      )}

      {/* Plan Name */}
      <div className="flex items-center gap-2 mb-4">
        {isPremium && <Crown className="w-6 h-6 text-sunshine-500" />}
        <h3 className="text-2xl font-display font-bold text-gray-800">{name}</h3>
      </div>

      {/* Price */}
      <div className="mb-4">
        <span className="text-4xl md:text-5xl font-bold text-gray-900">{price}</span>
        {period && <span className="text-gray-500 ml-2">/{period}</span>}
      </div>

      {/* Description */}
      <p className="text-gray-600 mb-6">{description}</p>

      {/* Features */}
      <ul className="space-y-3 mb-8">
        {features.map((feature, idx) => (
          <PlanFeature key={idx} included={feature.included}>
            {feature.text}
          </PlanFeature>
        ))}
      </ul>

      {/* CTA */}
      {isCurrentPlan ? (
        <div className="w-full py-4 text-center bg-mint-100 rounded-2xl text-mint-700 font-bold">
          ✓ Current Plan
        </div>
      ) : (
        <Button
          fullWidth
          size="lg"
          variant={isPremium ? 'primary' : 'secondary'}
          onClick={onSelect}
          loading={loading}
          icon={isPremium ? Crown : ArrowRight}
          iconPosition={isPremium ? 'left' : 'right'}
        >
          {isPremium ? 'Go Premium' : 'Get Started'}
        </Button>
      )}
    </div>
  );
};

export default function SubscriptionIndex() {
  const { auth } = usePage().props;
  const [loading, setLoading] = useState(null);
  
  const currentPlan = auth?.user?.subscription?.plan || 'free';

  const handleSelectPlan = async (planId) => {
    if (planId === 'free') {
      // Already free, go to register/dashboard
      if (!auth?.user) {
        router.visit('/register');
      }
      return;
    }

    setLoading(planId);
    
    try {
      // Redirect to Stripe checkout
      const response = await fetch('/api/subscription/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ plan: planId }),
      });
      
      const data = await response.json();
      
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: '$0',
      period: null,
      description: 'Perfect for trying out Story Teller',
      isPremium: false,
      isPopular: false,
      features: [
        { text: 'Access to 10 stories', included: true },
        { text: '20 games per week', included: true },
        { text: 'Basic drawing tools', included: true },
        { text: 'Browser voice playback', included: true },
        { text: 'Unlimited stories', included: false },
        { text: 'Download audio offline', included: false },
        { text: 'Premium voice options', included: false },
        { text: 'Priority support', included: false },
      ],
    },
    {
      id: 'premium_monthly',
      name: 'Premium',
      price: '$9.99',
      period: 'month',
      description: 'Unlock the full magical experience',
      isPremium: true,
      isPopular: true,
      features: [
        { text: 'Unlimited stories', included: true },
        { text: 'Unlimited games', included: true },
        { text: 'All drawing features', included: true },
        { text: 'All voice options', included: true },
        { text: 'Download audio offline', included: true },
        { text: 'Ad-free experience', included: true },
        { text: 'New content first', included: true },
        { text: 'Priority support', included: true },
      ],
    },
  ];

  return (
    <AppLayout>
      <Head title="Premium - Story Teller" />

      {/* Hero Section */}
      <section className="px-4 py-12 md:py-16">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-sunshine-100 rounded-full mb-6">
            <Sparkles className="w-4 h-4 text-sunshine-600" />
            <span className="text-sm font-semibold text-sunshine-700">
              Unlock the Magic
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6">
            <span className="text-gray-800">Give Your Child</span>
            <br />
            <span className="text-gradient-magic">Unlimited Adventures</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-12">
            With Premium, enjoy unlimited access to all stories, games, and creative tools. 
            The perfect gift for curious young minds!
          </p>

          {/* Mascot */}
          <div className="flex justify-center mb-12">
            <Mascot expression="excited" className="w-32 h-32 floating" />
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="px-4 pb-16">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 items-start">
            {plans.map((plan) => (
              <PlanCard
                key={plan.id}
                {...plan}
                currentPlan={currentPlan}
                onSelect={() => handleSelectPlan(plan.id)}
                loading={loading === plan.id}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Features Breakdown */}
      <section className="px-4 py-16 bg-lavender-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-center text-gray-800 mb-12">
            What You Get with Premium
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: BookOpen, color: 'lavender', title: 'Unlimited Stories', desc: 'Access our entire library of magical stories in multiple languages' },
              { icon: Gamepad2, color: 'mint', title: 'Unlimited Games', desc: 'Play all games without any weekly limits' },
              { icon: Download, color: 'peach', title: 'Offline Access', desc: 'Download stories for offline listening anywhere' },
              { icon: Shield, color: 'sunshine', title: 'Safe & Ad-Free', desc: 'No ads, no interruptions, just pure fun' },
            ].map((feature, idx) => (
              <div 
                key={idx}
                className="bg-white rounded-2xl p-6 text-center shadow-soft"
              >
                <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl bg-${feature.color}-100 
                                flex items-center justify-center`}>
                  <feature.icon className={`w-7 h-7 text-${feature.color}-600`} />
                </div>
                <h3 className="font-bold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 py-16">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-display font-bold text-center text-gray-800 mb-10">
            Common Questions
          </h2>

          <div className="space-y-4">
            {[
              {
                q: 'Can I cancel anytime?',
                a: 'Yes! You can cancel your subscription at any time. You\'ll continue to have access until the end of your billing period.',
              },
              {
                q: 'Is it safe for kids?',
                a: 'Absolutely! Story Teller is designed with child safety as a top priority. There are no ads, no external links, and all content is age-appropriate.',
              },
              {
                q: 'What payment methods do you accept?',
                a: 'We accept all major credit cards through Stripe, our secure payment provider.',
              },
              {
                q: 'Can multiple children use one account?',
                a: 'Yes! You can add multiple child profiles to one parent account. Each child gets their own personalized experience.',
              },
            ].map((faq, idx) => (
              <details 
                key={idx}
                className="group bg-white rounded-2xl shadow-soft overflow-hidden"
              >
                <summary className="flex items-center justify-between p-6 cursor-pointer font-bold text-gray-800 hover:bg-gray-50">
                  {faq.q}
                  <span className="text-2xl text-lavender-500 group-open:rotate-45 transition-transform">+</span>
                </summary>
                <div className="px-6 pb-6 text-gray-600">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-4 py-16 bg-gradient-to-r from-lavender-500 via-bubblegum-500 to-peach-500">
        <div className="max-w-3xl mx-auto text-center text-white">
          <Crown className="w-16 h-16 mx-auto mb-6 text-sunshine-300" />
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            Ready for Unlimited Magic?
          </h2>
          <p className="text-lg text-white/90 mb-8">
            Join thousands of happy families enjoying Story Teller Premium
          </p>
          <Button
            variant="sunshine"
            size="xl"
            icon={Crown}
            onClick={() => handleSelectPlan('premium_monthly')}
            loading={loading === 'premium_monthly'}
          >
            Start Premium Today
          </Button>
        </div>
      </section>
    </AppLayout>
  );
}

