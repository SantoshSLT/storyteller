<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Story;
use App\Models\Quiz;
use App\Models\DrawingTemplate;
use App\Models\Subscription;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create superadmin (only if doesn't exist)
        $admin = User::firstOrCreate(
            ['email' => 'admin@storyteller.com'],
            [
                'name' => 'Admin',
                'password' => Hash::make('password123'),
                'role' => 'superadmin',
            ]
        );

        // Create test parent user (only if doesn't exist)
        $parent = User::firstOrCreate(
            ['email' => 'parent@example.com'],
            [
                'name' => 'Test Parent',
                'password' => Hash::make('password123'),
                'role' => 'parent',
            ]
        );

        // Create subscription for parent (only if doesn't exist)
        Subscription::firstOrCreate(
            ['user_id' => $parent->id],
            [
                'plan' => 'free',
                'status' => 'active',
            ]
        );

        // Create sample stories
        $stories = [
            [
                'title' => 'The Kind Elephant',
                'description' => 'A heartwarming story about a friendly elephant who helps everyone in the jungle and learns that kindness always comes back.',
                'text' => "Once upon a time, in a beautiful jungle filled with tall trees and colorful flowers, there lived a kind elephant named Ellie. Ellie had the biggest heart in the whole jungle. She loved to help everyone she met.\n\nOne sunny morning, Ellie was walking by the river when she heard a tiny voice. \"Help! Help!\" cried the voice. Ellie looked around and saw a little mouse trapped on a rock in the middle of the rushing water.\n\n\"Don't worry, little friend!\" called Ellie. She waded into the river, and the water only came up to her knees. She stretched out her long trunk and gently picked up the mouse. \"There you go,\" she said, placing the mouse safely on the shore.\n\n\"Thank you so much!\" squeaked the mouse. \"You saved my life! My name is Max. If you ever need help, just call for me!\"\n\nEllie smiled. \"That's very kind of you, Max. But I'm so big, and you're so small. How could you ever help me?\"\n\nMax wiggled his whiskers. \"You never know when a small friend might come in handy!\"\n\nDays passed, and Ellie continued helping everyone in the jungle. She helped the birds reach the highest fruits. She gave the zebras shade under her big ears on hot days.\n\nOne day, while Ellie was resting under a big mango tree, she didn't notice a hunter's net hidden in the grass. She walked right into it, and the net wrapped around her legs! The more she struggled, the tighter it got.\n\n\"Oh no!\" cried Ellie. \"I'm stuck! Help!\"\n\nHer friends heard her calls. The birds flew down, but the net was too strong for their beaks. The zebras tried to pull, but they couldn't break the ropes.\n\nThen, a tiny voice said, \"Let me try!\"\n\nIt was Max, the little mouse! He scurried up to the net and began to nibble at the ropes with his sharp little teeth. Nibble, nibble, nibble! One by one, the ropes snapped.\n\nSoon, Ellie was free! \"Max! You saved me!\" she trumpeted happily.\n\nThe little mouse smiled. \"I told you a small friend could help!\"\n\nFrom that day on, Ellie and Max became the best of friends. And everyone in the jungle learned an important lesson: kindness comes in all sizes, and you never know when a friend – no matter how small – might save the day.\n\nThe End.",
                'language_code' => 'en',
                'age_min' => 3,
                'age_max' => 7,
                'category' => 'moral',
                'tags' => ['kindness', 'friendship', 'helping others'],
                'is_published' => true,
                'is_premium' => false,
            ],
            [
                'title' => 'The Magical Garden',
                'description' => 'Discover a secret garden where flowers can talk and wishes come true!',
                'text' => "In a quiet little village, there lived a curious girl named Lily. She loved exploring the woods behind her house. One day, she found a hidden path covered with sparkling purple flowers.\n\n\"How beautiful!\" Lily whispered. She followed the path deeper into the forest.\n\nAt the end of the path, she discovered the most magical garden she had ever seen. Flowers of every color swayed gently, and butterflies danced in the air.\n\n\"Welcome, Lily!\" said a voice. Lily looked around but saw no one.\n\n\"Down here!\" A bright yellow sunflower was smiling at her! \"We've been waiting for you!\"\n\n\"The flowers can talk?\" Lily gasped.\n\n\"Of course!\" giggled a pink rose. \"This is the Magical Garden. Here, wishes can come true – but only kind wishes!\"\n\nLily thought carefully. \"I wish... I wish my grandmother's garden would bloom again. She's been so sad since the flowers stopped growing.\"\n\nThe sunflower nodded wisely. \"A kind wish indeed! Take these magic seeds.\" A shower of golden seeds floated into Lily's hands.\n\nLily ran home and planted the seeds in her grandmother's garden. The next morning, the most beautiful flowers bloomed – sunflowers, roses, and daisies of every color!\n\nHer grandmother cried happy tears. \"It's a miracle!\"\n\nLily smiled, keeping the magical garden her little secret. She visited often, and the flowers always greeted her with joy.\n\nThe End.",
                'language_code' => 'en',
                'age_min' => 4,
                'age_max' => 8,
                'category' => 'fairy',
                'tags' => ['magic', 'garden', 'kindness', 'family'],
                'is_published' => true,
                'is_premium' => false,
            ],
            [
                'title' => 'The Brave Little Mouse',
                'description' => 'A tiny mouse proves that courage comes in all sizes.',
                'text' => "In a cozy hole in the wall lived a tiny mouse named Pip. Pip was the smallest mouse in his family, but he had the biggest dreams.\n\n\"I want to be brave like the cats!\" Pip would say.\n\n\"Cats aren't brave – they're scary!\" his mother would reply. \"Stay inside where it's safe.\"\n\nBut one night, something happened. Pip's baby sister Squeaky got her tail stuck under a heavy book that had fallen from the shelf above.\n\n\"Help! Help!\" cried Squeaky.\n\nMother tried to push the book, but it was too heavy. Father tried too, but it wouldn't budge.\n\n\"I'll get help!\" said Pip bravely. He squeezed out of the hole and into the big, scary house.\n\nThe house was dark and full of strange shadows. Pip's heart was beating fast, but he kept going. He had to save his sister!\n\nThen he saw it – the house cat, sleeping by the fireplace! Pip trembled. But he remembered something: the cat had a favorite toy – a small ball.\n\nCarefully, very carefully, Pip pushed the ball. It rolled across the floor and woke up the cat.\n\n\"Meow?\" The cat stretched and followed the ball... right past the bookshelf!\n\nAs the cat moved, its tail brushed against the book, pushing it just enough for Squeaky to pull free!\n\n\"Pip! You saved me!\" Squeaky cheered when they were all safe in their hole.\n\n\"You were so brave!\" said Mother proudly.\n\nPip smiled. He learned that being brave doesn't mean not being scared. It means doing what's right, even when you're afraid.\n\nThe End.",
                'language_code' => 'en',
                'age_min' => 2,
                'age_max' => 5,
                'category' => 'bedtime',
                'tags' => ['courage', 'family', 'bravery'],
                'is_published' => true,
                'is_premium' => false,
            ],
            [
                'title' => 'दयालु हाथी',
                'description' => 'एक दयालु हाथी की कहानी जो जंगल में सबकी मदद करता है।',
                'text' => "एक बार की बात है, एक खूबसूरत जंगल में एली नाम का एक दयालु हाथी रहता था। एली का दिल जंगल में सबसे बड़ा था। वह हर किसी की मदद करना पसंद करता था।\n\nएक सुबह, एली नदी के किनारे चल रहा था। तभी उसे एक छोटी सी आवाज़ सुनाई दी - \"बचाओ! बचाओ!\"\n\nएली ने देखा कि एक छोटा चूहा पानी में डूब रहा था। बिना देर किए, एली ने अपनी सूंड से चूहे को बचा लिया।\n\n\"धन्यवाद!\" चूहे ने कहा। \"मेरा नाम मैक्स है। अगर कभी तुम्हें मेरी ज़रूरत पड़े, मुझे बुला लेना!\"\n\nकुछ दिनों बाद, एली एक जाल में फंस गया। उसके दोस्तों ने बहुत कोशिश की लेकिन जाल टूटा नहीं।\n\nतभी मैक्स आया और अपने नुकीले दांतों से जाल को काट दिया!\n\n\"तुमने मुझे बचा लिया, मैक्स!\" एली खुशी से बोला।\n\n\"दोस्ती में बड़े-छोटे का कोई भेद नहीं होता,\" मैक्स मुस्कुराया।\n\nसमाप्त।",
                'language_code' => 'hi',
                'age_min' => 3,
                'age_max' => 7,
                'category' => 'moral',
                'tags' => ['दया', 'दोस्ती', 'मदद'],
                'is_published' => true,
                'is_premium' => false,
            ],
            [
                'title' => 'அன்பான யானை',
                'description' => 'காட்டில் அனைவருக்கும் உதவும் ஒரு அன்பான யானையின் கதை.',
                'text' => "ஒரு அழகான காட்டில் எல்லி என்ற அன்பான யானை வாழ்ந்தது. எல்லி காட்டில் உள்ள அனைவருக்கும் உதவும்.\n\nஒரு நாள் காலை, எல்லி ஆற்றங்கரையில் நடந்து கொண்டிருந்தது. அப்போது ஒரு சிறிய குரல் கேட்டது - \"காப்பாற்றுங்கள்!\"\n\nதண்ணீரில் ஒரு சிறிய எலி மூழ்கிக் கொண்டிருந்தது. எல்லி தன் தும்பிக்கையால் எலியை காப்பாற்றியது.\n\n\"நன்றி!\" எலி சொன்னது. \"என் பெயர் மேக்ஸ். உனக்கு எப்போதாவது உதவி தேவைப்பட்டால், என்னை அழை!\"\n\nசில நாட்களுக்குப் பிறகு, எல்லி ஒரு வலையில் சிக்கிக் கொண்டது. அதன் நண்பர்கள் முயன்றனர், ஆனால் வலை உடையவில்லை.\n\nஅப்போது மேக்ஸ் வந்தது! தன் கூர்மையான பற்களால் வலையை வெட்டியது!\n\n\"நீ என்னைக் காப்பாற்றினாய், மேக்ஸ்!\" எல்லி மகிழ்ச்சியுடன் சொன்னது.\n\n\"நட்பில் பெரியது சிறியது என்ற வேறுபாடு இல்லை,\" மேக்ஸ் புன்னகைத்தது.\n\nமுடிவு.",
                'language_code' => 'ta',
                'age_min' => 3,
                'age_max' => 7,
                'category' => 'moral',
                'tags' => ['அன்பு', 'நட்பு', 'உதவி'],
                'is_published' => true,
                'is_premium' => false,
            ],
        ];

        foreach ($stories as $storyData) {
            $storyData['created_by'] = $admin->id;
            Story::create($storyData);
        }

        // Create sample quizzes
        $quizzes = [
            [
                'title' => 'Animal Friends Quiz',
                'description' => 'How much do you know about animals?',
                'type' => 'knowledge',
                'category' => 'animals',
                'age_min' => 4,
                'age_max' => 8,
                'is_published' => true,
                'questions' => [
                    [
                        'question' => 'What sound does a cat make?',
                        'options' => ['Meow', 'Woof', 'Moo', 'Quack'],
                        'correct' => 0,
                    ],
                    [
                        'question' => 'How many legs does a spider have?',
                        'options' => ['4', '6', '8', '10'],
                        'correct' => 2,
                    ],
                    [
                        'question' => 'What is a baby dog called?',
                        'options' => ['Kitten', 'Puppy', 'Calf', 'Chick'],
                        'correct' => 1,
                    ],
                ],
            ],
            [
                'title' => 'Color Fun Quiz',
                'description' => 'Test your knowledge of colors!',
                'type' => 'trivia',
                'category' => 'colors',
                'age_min' => 3,
                'age_max' => 6,
                'is_published' => true,
                'questions' => [
                    [
                        'question' => 'What color is the sky?',
                        'options' => ['Red', 'Blue', 'Green', 'Yellow'],
                        'correct' => 1,
                    ],
                    [
                        'question' => 'What color do you get when you mix red and yellow?',
                        'options' => ['Purple', 'Green', 'Orange', 'Pink'],
                        'correct' => 2,
                    ],
                    [
                        'question' => 'What color are most leaves?',
                        'options' => ['Blue', 'Red', 'Green', 'Purple'],
                        'correct' => 2,
                    ],
                ],
            ],
        ];

        foreach ($quizzes as $quizData) {
            $quizData['created_by'] = $admin->id;
            // Only create if quiz with same title doesn't exist
            Quiz::firstOrCreate(
                ['title' => $quizData['title']],
                $quizData
            );
        }

        // Create sample drawing templates
        $templates = [
            ['title' => 'Happy Sun', 'category' => 'Nature', 'is_published' => true],
            ['title' => 'Cute Cat', 'category' => 'Animals', 'is_published' => true],
            ['title' => 'Rainbow', 'category' => 'Nature', 'is_published' => true],
            ['title' => 'Butterfly', 'category' => 'Animals', 'is_published' => true],
            ['title' => 'Flower Garden', 'category' => 'Nature', 'is_published' => true],
            ['title' => 'Happy House', 'category' => 'Objects', 'is_published' => true],
        ];

        foreach ($templates as $templateData) {
            $templateData['created_by'] = $admin->id;
            $templateData['image_path'] = 'templates/placeholder.png'; // Placeholder
            // Only create if template with same title doesn't exist
            DrawingTemplate::firstOrCreate(
                ['title' => $templateData['title']],
                $templateData
            );
        }

        $this->command->info('Database seeded successfully!');
        $this->command->info('Admin: admin@storyteller.com / password123');
        $this->command->info('Parent: parent@example.com / password123');
    }
}
