-- from.luve: import existing products. Run AFTER schema.sql
insert into categories (slug,label,blurb,sort_order) values
($q$keychain$q$,$q$Keychains$q$,$q$Little buddies for your bag & keys$q$,10),
($q$bracelet$q$,$q$Bracelet$q$,$q$Handmade bracelets full of meaning$q$,20),
($q$sticker$q$,$q$Stickers$q$,$q$Stick them anywhere, instant happy$q$,30)
on conflict (slug) do nothing;

insert into products (name,category_slug,description,price,images,variants,in_stock,featured,visible,sort_order) values
($q$𝗥𝗢𝗦𝗘 𝗗𝗨𝗦𝗧 🌸𔓘$q$,$q$bracelet$q$,$q$𝘚𝘰𝘮𝘦 𝘥𝘢𝘺𝘴 𝘤𝘢𝘭𝘭 𝘧𝘰𝘳 𝘢 𝘭𝘪𝘵𝘵𝘭𝘦 𝘴𝘰𝘧𝘵𝘯𝘦𝘴𝘴.

Inspired by quiet moments and gentle days, Rose Dust features soft toned beads paired with a safety pin detail as a symbol of connection and comfort. A piece made to accompany you through everyday moments, both big and small.

୨୧ Handmade with love and care.
୨୧ Adjustable (fits wrists approx. 14–27 cm)
୨୧ Materials: leather cord, stainless steel pin, and beads

𝗪𝗵𝗮𝘁'𝘀 𝗶𝗻𝗰𝗹𝘂𝗱𝗲𝗱?
-Bracelet
-Affirmation card
-Thank you card with mini mood tracker$q$,null,array[$q$assets/products/bracelet/rosedust.webp$q$],array[$q$Single$q$],true,true,true,10),
($q$𝗦𝗢𝗟𝗔𝗖𝗘 ⋆˚｡⋆$q$,$q$bracelet$q$,$q$𝘕𝘰𝘵 𝘢𝘭𝘭 𝘤𝘰𝘮𝘧𝘰𝘳𝘵 𝘤𝘰𝘮𝘦𝘴 𝘪𝘯 𝘣𝘪𝘨 𝘸𝘢𝘺𝘴.

Sometimes, it lives in the little things we keep close.
Solace features a safety pin as a symbol of support, protection, and a reminder that we don't have to go through everything alone.

୨୧ Handmade with love and care.
୨୧ Adjustable (fits wrists approx. 14–27 cm)
୨୧ Materials: Jade cord, stainless steel pin, and beads

𝗪𝗵𝗮𝘁'𝘀 𝗶𝗻𝗰𝗹𝘂𝗱𝗲𝗱?
-Bracelet
-Affirmation card
-Thank you card with mini mood tracker$q$,null,array[$q$assets/products/bracelet/solace.webp$q$],array[$q$Single$q$],true,false,true,20),
($q$𝗦𝗘𝗥𝗘𝗜𝗡 ₊˚*༄︎$q$,$q$bracelet$q$,$q$𝘈 𝘲𝘶𝘪𝘦𝘵 𝘱𝘪𝘦𝘤𝘦 𝘧𝘰𝘳 𝘦𝘷𝘦𝘳𝘺𝘥𝘢𝘺 𝘸𝘦𝘢𝘳.

Named after the French word "serein" a gentle rain that falls from a clear sky, this piece is a reminder that moments of calm can appear unexpectedly. Finished with a safety pin detail, Serein symbolizes support,
connection, and finding comfort in life's little things.

୨୧ Handmade with love and care
୨୧ Adjustable (fits wrists approx. 14–27 cm)
୨୧ Materials: Leather cord, stainless steel pin, and beads

𝗪𝗵𝗮𝘁'𝘀 𝗶𝗻𝗰𝗹𝘂𝗱𝗲𝗱?
-Bracelet
-Affirmation card
-Thank you card with mini mood tracker$q$,null,array[$q$assets/products/bracelet/serein.webp$q$],array[$q$Single$q$],true,false,true,30),
($q$𝗦𝗧𝗜𝗟𝗟𝗪𝗔𝗧𝗘𝗥 ♾️༄｡°$q$,$q$bracelet$q$,$q$𝘚𝘰𝘮𝘦 𝘵𝘩𝘪𝘯𝘨𝘴 𝘩𝘢𝘷𝘦 𝘯𝘰 𝘦𝘯𝘥.

Inspired by the infinity symbol, Stillwater is a reminder of the connections we carry, the memories that stay, and the possibilities still waiting ahead.

Just like the endless loop of infinity, every ending can become a new beginning, and every step becomes part of a journey that keeps unfolding.

୨୧ Handmade with love and care.
୨୧ Adjustable (fits wrists approx. 14–27 cm)
୨୧ Materials: jade cord, metal infinity pendant, and beads

𝗪𝗵𝗮𝘁’𝘀 𝗶𝗻𝗰𝗹𝘂𝗱𝗲𝗱?
-Bracelet
-Affirmation card
-Thank you card with mini mood tracker$q$,null,array[$q$assets/products/bracelet/stillwater.webp$q$],array[$q$Single$q$],true,true,true,40),
($q$𝗘𝗩𝗘𝗥𝗠𝗢𝗥𝗘 ♾️𔓘$q$,$q$bracelet$q$,$q$𝘚𝘰𝘮𝘦 𝘵𝘩𝘪𝘯𝘨𝘴 𝘯𝘦𝘷𝘦𝘳 𝘳𝘦𝘢𝘭𝘭𝘺 𝘭𝘦𝘢𝘷𝘦 𝘶𝘴.

With its infinity charm and soft-toned beads, Evermore is a little reminder of the people, memories, and moments that stay with us.

Simple, meaningful, and made to be worn every day.

୨୧ Handmade with love and care.
୨୧ Adjustable (fits wrists approx. 14–27 cm)
୨୧ Materials: Leather cord, metal infinity pendant, and beads

𝗪𝗵𝗮𝘁’𝘀 𝗶𝗻𝗰𝗹𝘂𝗱𝗲𝗱?
-Bracelet
-Affirmation card
-Thank you card with mini mood tracker$q$,null,array[$q$assets/products/bracelet/evermore.webp$q$],array[$q$Single$q$],true,false,true,50),
($q$𝗘𝗩𝗘𝗥𝗟𝗜𝗡𝗞𝗘𝗗 ♾️♡$q$,$q$bracelet$q$,$q$𝘚𝘰𝘮𝘦 𝘤𝘰𝘯𝘯𝘦𝘤𝘵𝘪𝘰𝘯𝘴 𝘴𝘵𝘢𝘺 𝘸𝘪𝘵𝘩 𝘶𝘴.

Featuring an infinity charm and heart-shaped beads, Everlinked is inspired by the bonds, 
memories, and moments that continue to shape us long after they happen.

A gentle reminder that meaningful connections don’t always fade with time
they become part of who we are.

୨୧ Handmade with love and care.
୨୧ Adjustable (fits wrists approx. 14–27 cm)
୨୧ Materials: jade cord, metal infinity pendant, and beads

𝗪𝗵𝗮𝘁’𝘀 𝗶𝗻𝗰𝗹𝘂𝗱𝗲𝗱?
-Bracelet
-Affirmation card
-Thank you card with mini mood tracker

Heart bead colours may vary, making each piece uniquely yours.$q$,null,array[$q$assets/products/bracelet/everlinked.webp$q$],array[$q$Single$q$],true,false,true,60),
($q$𝗜𝗡𝗧𝗘𝗥𝗧𝗪𝗜𝗡𝗘𝗗 ♾️$q$,$q$bracelet$q$,$q$𝘛𝘸𝘰 𝘱𝘢𝘵𝘩𝘴, 𝘦𝘯𝘥𝘭𝘦𝘴𝘴𝘭𝘺 𝘪𝘯𝘵𝘦𝘳𝘵𝘸𝘪𝘯𝘦𝘥.

Inspired by the infinity symbol and the woven design of the bracelet, Intertwined represents two lives connected through shared moments, memories, and experiences.

Like strands woven together, meaningful relationships grow over time. Different journeys, yet always finding ways back to each other through every twist and turn.

୨୧ Handmade with love and care.
୨୧ Adjustable (fits wrists approx. 14–27 cm)
୨୧ Materials: jade cord, metal infinity pendant, and beads.

𝗪𝗵𝗮𝘁’𝘀 𝗶𝗻𝗰𝗹𝘂𝗱𝗲𝗱?

•⁠ ⁠Available as a single bracelet or matching bundle set
•⁠ ⁠Affirmation card
•⁠ ⁠Thank you card with mini mood tracker$q$,null,array[$q$assets/products/bracelet/intertwined.webp$q$],array[$q$Single$q$,$q$Bundle set$q$],true,false,true,70),
($q$Lova Bloom$q$,$q$keychain$q$,$q$Meet LOVA – Daily Moments Collection. 🤍

A collection inspired by the little moments that make every day a little brighter.

Whether you’re reading your favorite book, taking photos, caring for plants, giving yourself a warm hug, or simply sharing a smile, there’s always a LOVA that feels just like you.

☆ PRODUCT DETAILS

- Made from premium acrylic using CNC laser cutting
- Double-sided printing
- 4 mm thickness
- 5 cm diameter
- Comes with an O-ring keychain, a glitter acrylic heart charm, a bell charm, and a chain (plastic + alloy)$q$,null,array[$q$assets/products/keychain/lova-bloom.webp$q$],array[$q$Single piece$q$],true,false,true,80),
($q$Lova Care$q$,$q$keychain$q$,$q$Meet LOVA – Daily Moments Collection. 🤍

A collection inspired by the little moments that make every day a little brighter.

Whether you’re reading your favorite book, taking photos, caring for plants, giving yourself a warm hug, or simply sharing a smile, there’s always a LOVA that feels just like you.

☆ PRODUCT DETAILS

- Made from premium acrylic using CNC laser cutting
- Double-sided printing
- 4 mm thickness
- 5 cm diameter
- Comes with an O-ring keychain, a glitter acrylic heart charm, a bell charm, and a chain (plastic + alloy)$q$,null,array[$q$assets/products/keychain/lova-care.webp$q$],array[$q$Single piece$q$],true,false,true,90),
($q$Lova Click$q$,$q$keychain$q$,$q$Meet LOVA – Daily Moments Collection. 🤍

A collection inspired by the little moments that make every day a little brighter.

Whether you’re reading your favorite book, taking photos, caring for plants, giving yourself a warm hug, or simply sharing a smile, there’s always a LOVA that feels just like you.

☆ PRODUCT DETAILS

- Made from premium acrylic using CNC laser cutting
- Double-sided printing
- 4 mm thickness
- 5 cm diameter
- Comes with an O-ring keychain, a glitter acrylic heart charm, a bell charm, and a chain (plastic + alloy)$q$,null,array[$q$assets/products/keychain/lova-click.webp$q$],array[$q$Single piece$q$],true,false,true,100),
($q$Lova Comfort$q$,$q$keychain$q$,$q$Meet LOVA – Daily Moments Collection. 🤍

A collection inspired by the little moments that make every day a little brighter.

Whether you’re reading your favorite book, taking photos, caring for plants, giving yourself a warm hug, or simply sharing a smile, there’s always a LOVA that feels just like you.

☆ PRODUCT DETAILS

- Made from premium acrylic using CNC laser cutting
- Double-sided printing
- 4 mm thickness
- 5 cm diameter
- Comes with an O-ring keychain, a glitter acrylic heart charm, a bell charm, and a chain (plastic + alloy)$q$,null,array[$q$assets/products/keychain/lova-comfort.webp$q$],array[$q$Single piece$q$],true,false,true,110),
($q$Lova Love$q$,$q$keychain$q$,$q$Meet LOVA – Daily Moments Collection. 🤍

A collection inspired by the little moments that make every day a little brighter.

Whether you’re reading your favorite book, taking photos, caring for plants, giving yourself a warm hug, or simply sharing a smile, there’s always a LOVA that feels just like you.

☆ PRODUCT DETAILS

- Made from premium acrylic using CNC laser cutting
- Double-sided printing
- 4 mm thickness
- 5 cm diameter
- Comes with an O-ring keychain, a glitter acrylic heart charm, a bell charm, and a chain (plastic + alloy)$q$,null,array[$q$assets/products/keychain/lova-love.webp$q$],array[$q$Single piece$q$],true,false,true,120),
($q$Lova Reads$q$,$q$keychain$q$,$q$Meet LOVA – Daily Moments Collection. 🤍

A collection inspired by the little moments that make every day a little brighter.

Whether you’re reading your favorite book, taking photos, caring for plants, giving yourself a warm hug, or simply sharing a smile, there’s always a LOVA that feels just like you.

☆ PRODUCT DETAILS

- Made from premium acrylic using CNC laser cutting
- Double-sided printing
- 4 mm thickness
- 5 cm diameter
- Comes with an O-ring keychain, a glitter acrylic heart charm, a bell charm, and a chain (plastic + alloy)$q$,null,array[$q$assets/products/keychain/lova-reads.webp$q$],array[$q$Single piece$q$],true,false,true,130),
($q$Lova Smile$q$,$q$keychain$q$,$q$Meet LOVA – Daily Moments Collection. 🤍

A collection inspired by the little moments that make every day a little brighter.

Whether you’re reading your favorite book, taking photos, caring for plants, giving yourself a warm hug, or simply sharing a smile, there’s always a LOVA that feels just like you.

☆ PRODUCT DETAILS

- Made from premium acrylic using CNC laser cutting
- Double-sided printing
- 4 mm thickness
- 5 cm diameter
- Comes with an O-ring keychain, a glitter acrylic heart charm, a bell charm, and a chain (plastic + alloy)$q$,null,array[$q$assets/products/keychain/lova-smile.webp$q$],array[$q$Single piece$q$],true,false,true,140),
($q$Blind Bag$q$,$q$keychain$q$,$q$This series was made from the small emotions that are often hard to explain but easy to relate to.

Inside each blind bag, you’ll get one random character. Maybe it’s The Overthinker, The Numb One, The Healing One... or maybe the secret one is waiting for you.

☆ PRODUCT DETAILS
- Made from premium acrylic using CNC laser cutting
- Double-sided printing
- 4 mm thickness
- 5 cm diameter
- Comes with a key ring and a cute bell charm$q$,null,array[$q$assets/products/keychain/blindpack.webp$q$],array[$q$Random$q$],true,true,true,150),
($q$Design Komunikasi Visual Core Sticker Pack 🎨$q$,$q$sticker$q$,$q$A sticker pack made for every DKV student. Simple, relatable, and perfect for decorating your laptop, iPad, journal, or anything you love.

☆ PRODUCT DETAILS

- 6 cm sticker size
- Premium vinyl with glitter lamination
- Waterproof$q$,null,array[$q$assets/products/sticker/dkv-core-sticker-pack.webp$q$],array[$q$1 pack$q$],true,false,true,160);

insert into faqs (question,answer,sort_order) values
($q$How do I order?$q$,$q$Pick a product in the Catalog, open it for details, choose your options and quantity, then tap Order via WhatsApp. Your order is filled in automatically in the chat, just send it.$q$,10),
($q$How do I pay?$q$,$q$Payment is confirmed over WhatsApp. Available methods (bank transfer, e-wallet, etc.) will be shared in the chat.$q$,20),
($q$Where do you ship and how long does it take?$q$,$q$We ship across Indonesia. Delivery time and shipping cost depend on your city and the courier, and are confirmed when you order.$q$,30),
($q$Is everything always in stock?$q$,$q$Some items are limited. Please check the latest stock on WhatsApp before paying.$q$,40),
($q$Can I order in bulk or become a reseller?$q$,$q$Yes! Message us from the Contact page and choose the topic Bulk order / reseller.$q$,50),
($q$What if my item is damaged or wrong?$q$,$q$Send us a photo or unboxing video on WhatsApp as soon as possible and we will help find a solution.$q$,60);

insert into settings (key,value) values
('wa','6283899076938'),
('announce','Order via WhatsApp. Shipping across Indonesia.'),
('infobar','Your favorite cute accessories, just click and order via WhatsApp')
on conflict (key) do nothing;

insert into social_links (label,url,sort_order) values
('Instagram','https://instagram.com/from.luve',10),
('TikTok','https://tiktok.com/@from.luve',20);
