-- Seed Data for Protein Café Ecosystem
-- Zero-cost initial seed for menu, subscription plans, and brand settings

-- 1. App Settings
INSERT INTO public.app_settings (key, value, description)
VALUES
('brand_identity', '{
    "cafe_name": "Healthy Nation",
    "tagline": "Precision Fuel & Performance Nutrition",
    "description": "Nutrient-conscious protein kitchen located in JP Nagar, Bengaluru. Whole food ingredients, clean macros, and zero refined sugars.",
    "phone": "+91 73494 70274",
    "email": "fuel@healthynation.in",
    "address": "4, 15th Cross, 17th Main Rd, 2nd Phase, J. P. Nagar, Bengaluru, Karnataka 560078",
    "opening_hours": "Mon-Sun: 8:00 AM – 11:00 PM",
    "instagram": "@healthynation.in",
    "gst_number": "29AABCU9603R1Z7",
    "gst_rate_percent": 5.0,
    "fssai_lic_no": "11224333000456",
    "currency_symbol": "₹",
    "currency_code": "INR"
}'::jsonb, 'Core café branding, contact, and tax configurations')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- 2. Subscription Plans
INSERT INTO public.subscription_plans (id, name, description, price_paise, bonus_paise, validity_type, is_active, benefits, display_order)
VALUES
('b1111111-1111-1111-1111-111111111111', 'Starter Fuel', 'Ideal for individuals starting their fitness nutrition journey. 100% carry-forward validity.', 300000, 20000, 'unlimited', true, '["₹3,200 Total Usable Credit", "Unlimited Validity", "Full Menu Access", "Instant Staff Activation"]'::jsonb, 1),
('b2222222-2222-2222-2222-222222222222', 'Premium Athlete', 'Our most popular regular fuel plan with 11.6% bonus credit boost.', 600000, 70000, 'unlimited', true, '["₹6,700 Total Usable Credit", "₹700 Free Bonus Credit", "Unlimited Validity", "Free Monthly Macro Consultation", "Priority Kitchen Preparation"]'::jsonb, 2),
('b3333333-3333-3333-3333-333333333333', 'Pro Bodybuilder', 'High-volume fuel plan for rigorous athletes and daily consumers with ₹1,500 bonus credit.', 1000000, 150000, 'unlimited', true, '["₹11,500 Total Usable Credit", "₹1,500 Free Bonus Credit", "Unlimited Validity", "Complimentary Whey Scoop Upgrade", "VIP Reservation at Café"]'::jsonb, 3),
('b4444444-4444-4444-4444-444444444444', 'Elite Performance', 'The ultimate prepaid pass with maximum 20% promotional value addition.', 1500000, 300000, 'unlimited', true, '["₹18,000 Total Usable Credit", "₹3,000 Free Bonus Credit", "Unlimited Validity", "Complimentary Shaker Bottle", "Direct Nutritionist Review"]'::jsonb, 4)
ON CONFLICT (id) DO NOTHING;

-- 3. Menu Categories
INSERT INTO public.menu_categories (id, name, slug, description, display_order, is_active)
VALUES
('c1111111-1111-1111-1111-111111111111', 'Protein Oats', 'protein-oats', 'Slow-cooked rolled oats infused with premium whey or plant protein and fresh toppings.', 1, true),
('c2222222-2222-2222-2222-222222222222', 'Burrito Bowls', 'burrito-bowls', 'Brown rice, quinoa, grilled chicken/paneer, black beans and fresh guacamole.', 2, true),
('c3333333-3333-3333-3333-333333333333', 'Protein Shakes', 'protein-shakes', 'Ultra-filtered cold-pressed shakes packed with 30g+ pure protein.', 3, true),
('c4444444-4444-4444-4444-444444444444', 'Superfood Smoothies', 'smoothies', 'Whole fruit, greens, seeds, and electrolytes for effortless recovery.', 4, true),
('c5555555-5555-5555-5555-555555555555', 'Pre-workout Drinks', 'pre-workout-drinks', 'Cold brews, beetroot energizers, and amino acid refreshers.', 5, true),
('c6666666-6666-6666-6666-666666666666', 'Healthy Snacks', 'healthy-snacks', 'Protein cookies, baked sweet potato wedges, and roasted edamame.', 6, true)
ON CONFLICT (id) DO NOTHING;

-- 4. Menu Items
INSERT INTO public.menu_items (id, category_id, name, description, price_paise, protein_grams, calories, carbs_grams, fat_grams, dietary_type, is_available, display_order, image_url)
VALUES
-- Protein Oats
('m1111111-0001-0000-0000-000000000001', 'c1111111-1111-1111-1111-111111111111', 'Dark Chocolate Almond Whey Oats', 'Organic rolled oats simmered with Belgian dark cocoa, isolate whey, almond butter, and chia seeds.', 28000, 32.0, 420, 48.0, 11.0, 'veg', true, 1, 'https://images.unsplash.com/photo-1517673400267-0251440c45dc?auto=format&fit=crop&w=600&q=80'),
('m1111111-0001-0000-0000-000000000002', 'c1111111-1111-1111-1111-111111111111', 'Blueberry Vanilla Overnight Oats', 'Overnight oat bowl with wild blueberries, Greek yogurt, Madagascar vanilla whey, and crushed flax.', 29000, 28.5, 380, 52.0, 6.5, 'veg', true, 2, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80'),

-- Burrito Bowls
('m2222222-0002-0000-0000-000000000001', 'c2222222-2222-2222-2222-222222222222', 'Grilled Herb Chicken Power Bowl', '200g tender sous-vide chicken breast over cilantro lime brown rice, black beans, fajita peppers, and salsa verde.', 38000, 48.0, 560, 54.0, 14.0, 'non_veg', true, 1, 'https://lh3.googleusercontent.com/grass-cs/AABkmLcnK99S_FUkClPQ26KTGPLlhW8_BkrRV9txbqSyVTfCzSh_pZxVnZIBBWwCKC_Rcn8NgRWyDiqCAlFhVywmrMo8CDdv8P2NnxQC0VyVn5_ZiKP-HBj1NPnZQCYkpQMbsc2au71FdsFfKZ5o=w1200-h900-k-no'),
('m2222222-0002-0000-0000-000000000002', 'c2222222-2222-2222-2222-222222222222', 'Paneer Tikka Quinoa Fiesta Bowl', '200g roasted spiced low-fat paneer, organic white quinoa, sweet corn, guacamole, and lime crema.', 36000, 36.0, 530, 46.0, 21.0, 'veg', true, 2, 'https://lh3.googleusercontent.com/0G0t53kF5PaF7Ps9JyhgIv1CUnQDiQtgAnV9p6dN0zPHvH-NyJ_eEDCKIzcPzRuoAOlT2j9GKd_O9o654JGXbKhNoGzcmXiIpDk42ed_=w1200-h900-k-no'),
('m2222222-0002-0000-0000-000000000003', 'c2222222-2222-2222-2222-222222222222', 'Smoked Tofu & Edamame Vegan Bowl', 'Crispy smoked tofu, edamame beans, roasted broccoli, avocado, tahini drizzle, and black wild rice.', 35000, 32.0, 490, 44.0, 17.0, 'vegan', true, 3, 'https://lh3.googleusercontent.com/j2S0jWqfmqfb-bf3o5k_TcLjA_iyWgGE0T3YpnJahuY3c-ealQlkirP5jV_aF3-SmjwsNLEr-d0PFTJDry2wggrTDo4lOAnK3fxJha6mFw=w1200-h900-k-no'),

-- Protein Shakes
('m3333333-0003-0000-0000-000000000001', 'c3333333-3333-3333-3333-333333333333', 'Peanut Butter Anabolic Blast', 'Cold-filtered whey isolate, natural crunchy peanut butter, banana, raw honey, and almond milk.', 25000, 38.0, 440, 35.0, 14.0, 'veg', true, 1, 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80'),
('m3333333-0003-0000-0000-000000000002', 'c3333333-3333-3333-3333-333333333333', 'Matcha Mint Clean Isolate Shake', 'Ceremonial grade Japanese matcha, whey isolate, fresh mint leaves, cucumber water, and spirulina.', 26000, 34.0, 240, 14.0, 3.0, 'veg', true, 2, 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=600&q=80'),
('m3333333-0003-0000-0000-000000000003', 'c3333333-3333-3333-3333-333333333333', 'Double Espresso Cold Brew Shake', 'Single origin espresso, grass-fed whey protein, MCT oil, and cold skim milk. Zero sugar.', 27000, 32.0, 210, 8.0, 4.5, 'veg', true, 3, 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80'),

-- Superfood Smoothies
('m4444444-0004-0000-0000-000000000001', 'c4444444-4444-4444-4444-444444444444', 'Acai Antioxidant Recovery Bowl', 'Frozen organic acai, strawberries, pomegranate seeds, coconut water, topped with granola & pumpkin seeds.', 32000, 16.0, 340, 58.0, 7.0, 'vegan', true, 1, 'https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=600&q=80'),
('m4444444-0004-0000-0000-000000000002', 'c4444444-4444-4444-4444-444444444444', 'Tropical Green Electrolyte Cooler', 'Baby spinach, celery, pineapple, ginger, lime, Himalayan pink salt, and tender coconut water.', 22000, 6.0, 160, 34.0, 1.0, 'vegan', true, 2, 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=600&q=80'),

-- Pre-workout Drinks
('m5555555-0005-0000-0000-000000000001', 'c5555555-5555-5555-5555-555555555555', 'Beetroot Nitric Oxide Surge', 'Fresh organic cold-pressed beetroot, pomegranate, green apple, and ginger for maximum blood flow & pump.', 19000, 4.0, 130, 28.0, 0.5, 'vegan', true, 1, 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=600&q=80'),
('m5555555-0005-0000-0000-000000000002', 'c5555555-5555-5555-5555-555555555555', 'Nitro Cold Brew Black Fuel', '18-hour steeped Ethiopian light roast coffee infused with nitrogen for smooth texture and clean caffeine.', 18000, 2.0, 15, 2.0, 0.0, 'vegan', true, 2, 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80'),

-- Healthy Snacks
('m6666666-0006-0000-0000-000000000001', 'c6666666-6666-6666-6666-666666666666', 'Gourmet Protein Brownie (Fudge)', 'Baked with black beans, oat flour, whey protein isolate, and 70% dark chocolate. Zero refined flour.', 16000, 18.0, 230, 22.0, 7.5, 'veg', true, 1, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80'),
('m6666666-0006-0000-0000-000000000002', 'c6666666-6666-6666-6666-666666666666', 'Rosemary Roasted Sweet Potato Fries', 'Air-crisped Japanese sweet potato batons with cold-pressed olive oil, fresh rosemary, and garlic aioli dip.', 19000, 5.0, 210, 38.0, 5.0, 'vegan', true, 2, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80')
ON CONFLICT (id) DO NOTHING;

-- 5. Seed Customer (Sample for quick POS testing)
INSERT INTO public.customers (id, customer_code, full_name, phone, email, notes, whatsapp_consent, status, qr_token)
VALUES
('a1111111-0000-0000-0000-000000000001', 'CUST-1001', 'Vikram Malhotra', '9876543210', 'vikram.m@example.com', 'Crossfit athlete, gluten sensitive. Drinks almond milk.', true, 'active', 'qr_token_vikram_m_9876543210'),
('a2222222-0000-0000-0000-000000000002', 'CUST-1002', 'Ananya Sharma', '9876543211', 'ananya.s@example.com', 'Prefers vegan bowls and post-workout whey smoothies.', true, 'active', 'qr_token_ananya_s_9876543211')
ON CONFLICT (id) DO NOTHING;

-- Seed Wallet with Sample Balance (₹6,000 paid + ₹700 promotional = ₹6,700 total)
INSERT INTO public.wallets (id, customer_id, paid_balance_paise, promotional_balance_paise, version)
VALUES
('w1111111-0000-0000-0000-000000000001', 'a1111111-0000-0000-0000-000000000001', 600000, 70000, 1),
('w2222222-0000-0000-0000-000000000002', 'a2222222-0000-0000-0000-000000000002', 300000, 20000, 1)
ON CONFLICT (customer_id) DO UPDATE SET
    paid_balance_paise = EXCLUDED.paid_balance_paise,
    promotional_balance_paise = EXCLUDED.promotional_balance_paise;

