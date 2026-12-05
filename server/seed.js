import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { User } from './models/User.js';
import { Destination } from './models/Destination.js';
import { Package } from './models/Package.js';
import { Trip } from './models/Trip.js';
import { ItineraryItem } from './models/ItineraryItem.js';
import { Booking } from './models/Booking.js';
import { Review } from './models/Review.js';

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB for seeding...');

    await Promise.all([
      User.deleteMany({}),
      Destination.deleteMany({}),
      Package.deleteMany({}),
      Trip.deleteMany({}),
      ItineraryItem.deleteMany({}),
      Booking.deleteMany({}),
      Review.deleteMany({}),
    ]);

    const travellerHash = await User.hashPassword('Traveller@123');
    const providerHash = await User.hashPassword('Provider@123');
    const adminHash = await User.hashPassword('Admin@123');

    const [traveller, traveller2, provider1, provider2, admin] = await User.create([
      {
        name: 'Aarav Mehta',
        email: 'traveller@wandercraft.dev',
        passwordHash: travellerHash,
        role: 'traveller',
        profile: {
          phone: '+91 98765 43210',
          bio: 'Slow-travel enthusiast obsessed with mountain trails, coastal cafes, and heritage architecture.',
          preferences: {
            travelStyle: 'Adventure',
            interests: ['Trekking', 'Local Cuisine', 'Photography', 'Architecture'],
            dietaryNotes: 'Vegetarian friendly',
          },
          savedTravellers: [
            { name: 'Riya Mehta', age: 29, relation: 'Spouse', nationality: 'India' },
            { name: 'Kabir Mehta', age: 6, relation: 'Son', nationality: 'India' },
          ],
        },
      },
      {
        name: 'Elena Vance',
        email: 'elena@wandercraft.dev',
        passwordHash: travellerHash,
        role: 'traveller',
        profile: {
          phone: '+1 415 555 0198',
          bio: 'Design researcher chasing sunlit islands and historic cities.',
          preferences: {
            travelStyle: 'Luxury',
            interests: ['Wellness', 'Art Museums', 'Sailing'],
          },
        },
      },
      {
        name: 'Vikram Kapoor',
        email: 'provider@wandercraft.dev',
        passwordHash: providerHash,
        role: 'provider',
        profile: {
          phone: '+91 98111 22334',
          companyName: 'Summit & Shore Expeditions',
          bio: 'Curated small-group alpine treks, boutique stays, and cultural immersions across Asia & Europe.',
        },
      },
      {
        name: 'Sofia Rossi',
        email: 'sofia.partner@wandercraft.dev',
        passwordHash: providerHash,
        role: 'provider',
        profile: {
          phone: '+39 055 123 4567',
          companyName: 'Azure Horizon Tours',
          bio: 'Boutique coastal retreats, island hopping charters, and culinary heritage trails.',
        },
      },
      {
        name: 'Maya Lin',
        email: 'admin@wandercraft.dev',
        passwordHash: adminHash,
        role: 'admin',
        profile: {
          phone: '+1 212 555 0144',
          bio: 'Platform operations & partner quality lead at WanderCraft.',
        },
      },
    ]);

    const destinations = await Destination.create([
      {
        name: 'Manali & Solang Valley',
        country: 'India',
        region: 'Himachal Pradesh',
        category: 'Hill Station',
        bestSeason: 'March – June & Oct – Feb',
        featured: true,
        description:
          'Snow-dusted Himalayan ridges, pine forests, riverside cafes in Old Manali, and thrilling alpine passes including Rohtang and Atal Tunnel.',
        highlights: [
          'Solang Valley paragliding & ropeway',
          'Old Manali cedar trails & riverside cafes',
          'Hadimba Devi Temple & Vashisht hot springs',
          'Atal Tunnel drive to Sissu Valley',
        ],
        images: [
          'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1593181629936-11c609b8db9b?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        name: 'Santorini Caldera',
        country: 'Greece',
        region: 'Cyclades',
        category: 'Beach',
        bestSeason: 'May – October',
        featured: true,
        description:
          'Iconic whitewashed cliffside villages perched above volcanic Aegean waters, celebrated for golden-hour sunsets in Oia and sailing excursions.',
        highlights: [
          'Oia sunset promenade & blue-domed chapels',
          'Catamaran caldera cruise & volcanic hot springs',
          'Fira to Oia scenic cliff walk',
          'Local Assyrtiko vineyard tastings',
        ],
        images: [
          'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        name: 'Kyoto Heritage Circuit',
        country: 'Japan',
        region: 'Kansai',
        category: 'Heritage',
        bestSeason: 'March – May & Oct – Nov',
        featured: true,
        description:
          'Centuries-old Zen gardens, vermilion torii gates of Fushimi Inari, bamboo groves of Arashiyama, and traditional wooden machiya teahouses.',
        highlights: [
          'Fushimi Inari sunrise hike',
          'Arashiyama Bamboo Grove & Tenryu-ji',
          'Gion evening lantern walk',
          'Matcha tea ceremony in Higashiyama',
        ],
        images: [
          'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        name: 'Patagonia Torres del Paine',
        country: 'Chile',
        region: 'Magallanes',
        category: 'Adventure',
        bestSeason: 'November – March',
        featured: true,
        description:
          'Granite spires, turquoise glacial lakes, and wind-sculpted steppes at the southern edge of the Andes—a paradise for trekkers.',
        highlights: [
          'Base of the Towers trek',
          'Grey Glacier boat navigation',
          'Cuernos del Paine viewpoint',
          'Guanaco & Andean condor spotting',
        ],
        images: [
          'https://images.unsplash.com/photo-1531761535209-180857e963b9?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        name: 'Ubud & Nusa Penida',
        country: 'Indonesia',
        region: 'Bali',
        category: 'Wellness',
        bestSeason: 'April – October',
        featured: false,
        description:
          'Emerald terraced rice paddies, holistic bamboo yoga sanctuaries, sacred water temples, and dramatic limestone cliffs off the coast.',
        highlights: [
          'Tegallalang Rice Terrace morning walk',
          'Tirta Empul purification ritual',
          'Kelingking Beach cliff vista',
          'Sound healing & Balinese spa retreat',
        ],
        images: [
          'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        name: 'Jaipur Royal Heritage',
        country: 'India',
        region: 'Rajasthan',
        category: 'Heritage',
        bestSeason: 'October – March',
        featured: false,
        description:
          'The Pink City blends Rajput hilltop fortresses, astronomical observatories, ornate havelis, and vibrant spice & textile bazaars.',
        highlights: [
          'Amber Fort & Sheesh Mahal',
          'Hawa Mahal & City Palace',
          'Nahargarh Fort sunset overlook',
          'Johari Bazaar heritage food walk',
        ],
        images: [
          'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        name: 'Kerala Backwaters & Alleppey',
        country: 'India',
        region: 'Kerala',
        category: 'Wellness',
        bestSeason: 'September – March',
        featured: true,
        description:
          'Tranquil palm-fringed lagoons, serene houseboat cruises on Vembanad Lake, Ayurvedic wellness therapies, and aromatic spice villages.',
        highlights: [
          'Overnight traditional kettuvallam houseboat cruise',
          'Ayurvedic rejuvenating massage & steam therapy',
          'Village canoe ride through narrow palm canals',
          'Kuttanad paddy fields & sunset lagoon views',
        ],
        images: [
          'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        name: 'Goa Coastal Paradise & Old Goa',
        country: 'India',
        region: 'Goa',
        category: 'Beach',
        bestSeason: 'November – February',
        featured: true,
        description:
          'Sun-kissed golden Arabian Sea beaches, vibrant coastal flea markets, 16th-century Portuguese cathedrals, and water sports at sunset.',
        highlights: [
          'Palolem & Anjuna beach hopping',
          'Basilica of Bom Jesus & Fontainhas Latin Quarter',
          'Dudhsagar Waterfalls jungle safari',
          'Sunset catamaran cruise with Goan seafood BBQ',
        ],
        images: [
          'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1587922546307-776227941871?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        name: 'Leh Ladakh & Pangong Tso',
        country: 'India',
        region: 'Ladakh',
        category: 'Adventure',
        bestSeason: 'May – September',
        featured: true,
        description:
          'Dramatic high-altitude Tibetan plateau, vibrant prayer flags at ancient cliff monasteries, Khardung La pass, and the mesmerizing colors of Pangong Lake.',
        highlights: [
          'Pangong Tso & Nubra Valley double-humped camel safari',
          'Khardung La high-altitude motor pass drive',
          'Thiksey & Hemis monastery sunrise chants',
          'Magnetic Hill & confluence of Indus and Zanskar rivers',
        ],
        images: [
          'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        name: 'Varanasi Sacred Ghats & Heritage',
        country: 'India',
        region: 'Uttar Pradesh',
        category: 'Heritage',
        bestSeason: 'October – March',
        featured: false,
        description:
          'One of the oldest continuously inhabited cities on Earth. Spiritual Ganga Aarti ceremonies, labyrinthine heritage alleys, and dawn boat rides.',
        highlights: [
          'Dashashwamedh Ghat evening Grand Ganga Aarti',
          'Dawn wooden boat rowing on the Holy Ganges',
          'Sarnath Buddhist pilgrimage circuit',
          'Banarasi silk weaving and street food walks',
        ],
        images: [
          'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1571536802807-30451e3955d8?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        name: 'Udaipur City of Lakes & Palaces',
        country: 'India',
        region: 'Rajasthan',
        category: 'Heritage',
        bestSeason: 'September – March',
        featured: false,
        description:
          'Romantic Mewar palace courtyards floating on Lake Pichola, scenic Aravalli hill viewpoints, ornate stepwells, and traditional puppet theaters.',
        highlights: [
          'City Palace museum and royal courtyards',
          'Lake Pichola sunset boat cruise to Jag Mandir',
          'Saheliyon-ki-Bari marble fountains',
          'Rooftop candlelit dining overlooking illuminated palaces',
        ],
        images: [
          'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        name: 'Munnar Tea Hills & Western Ghats',
        country: 'India',
        region: 'Kerala',
        category: 'Hill Station',
        bestSeason: 'September – May',
        featured: false,
        description:
          'Rolling emerald tea carpet slopes, misty mountain peaks, wildlife in Eravikulam National Park, and fragrant cardamom plantations.',
        highlights: [
          'Kolukkumalai highest tea estate sunrise jeep safari',
          'Eravikulam Nilgiri Tahr wildlife spotting',
          'Attukal Waterfalls & spice garden walks',
          'Mattupetty Dam boat rides and tea museum visits',
        ],
        images: [
          'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        name: 'Rishikesh & Ganga Adventure Valley',
        country: 'India',
        region: 'Uttarakhand',
        category: 'Adventure',
        bestSeason: 'September – November & March – May',
        featured: false,
        description:
          'The yoga capital of the world set in the Himalayan foothills along the jade-green waters of the Ganges. Renowned for white-water rafting and cliff camping.',
        highlights: [
          'White-water river rafting from Shivpuri to Rishikesh',
          'Triveni Ghat sunset Maha Aarti with temple bells',
          'The Beatles Ashram heritage graffiti walk',
          'Riverside beach camping and bungee jumping',
        ],
        images: [
          'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        name: 'Andaman Havelock & Radhanagar Beach',
        country: 'India',
        region: 'Andaman & Nicobar Islands',
        category: 'Beach',
        bestSeason: 'October – May',
        featured: false,
        description:
          'Crescent-shaped powdery white sand beaches voted among the best in Asia, crystal-clear turquoise waters, and vibrant coral reef scuba diving.',
        highlights: [
          'Radhanagar Beach sunset walk and swimming',
          'Elephant Beach coral reef snorkeling and sea-walking',
          'Scuba diving with certified PADI divemasters',
          'Mangrove kayak trails and scuba expeditions',
        ],
        images: [
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=80',
        ],
      },
    ]);

    // Save Indian and international destinations to primary traveller wishlist
    traveller.savedDestinations = [
      destinations[0]._id, // Manali
      destinations[6]._id, // Kerala
      destinations[7]._id, // Goa
      destinations[8]._id, // Ladakh
      destinations[1]._id, // Santorini
    ];
    await traveller.save();

    const packages = await Package.create([
      {
        providerId: provider1._id,
        destinationId: destinations[0]._id,
        title: 'Himalayan Pine & Pass Explorer (5 Days)',
        packageType: 'Tour Package',
        durationDays: 5,
        price: 32500,
        capacity: 14,
        status: 'active',
        description:
          'Experience Old Manali boutique cabins, guided Solang Valley snow/adventure activities, and a scenic day expedition across the Atal Tunnel to Sissu waterfalls.',
        inclusions: [
          '4 nights boutique mountain chalet stay',
          'Daily breakfast & Himalayan dinner',
          'Private SUV transfers & Atal Tunnel pass',
          'Guided Hampta Pass meadow walk',
        ],
        images: [
          'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
        ],
        ratingAverage: 4.8,
        reviewCount: 1,
      },
      {
        providerId: provider2._id,
        destinationId: destinations[1]._id,
        title: 'Caldera Sunset Villa & Catamaran Escape',
        packageType: 'Tour Package',
        durationDays: 4,
        price: 98000,
        capacity: 10,
        status: 'active',
        description:
          'Stay in an Oia cliffside suite overlooking the Aegean Sea with a semi-private sunset catamaran cruise, volcanic hot springs swim, and Cycladic wine tasting.',
        inclusions: [
          '3 nights cliffside caldera suite',
          '5-hour sunset catamaran cruise with BBQ',
          'Airport/port private transfers',
          'Assyrtiko vineyard tasting tour',
        ],
        images: [
          'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
        ],
        ratingAverage: 5,
        reviewCount: 1,
      },
      {
        providerId: provider1._id,
        destinationId: destinations[2]._id,
        title: 'Kyoto Zen Temples & Tea Heritage Trail',
        packageType: 'Tour Package',
        durationDays: 6,
        price: 121000,
        capacity: 12,
        status: 'active',
        description:
          'Immerse yourself in Kyoto’s timeless neighbourhoods with early-morning temple access, Arashiyama rickshaw rides, Nishiki Market food walks, and a private tea master session.',
        inclusions: [
          '5 nights curated machiya-inspired hotel',
          'IC transit pass & guided walking tours',
          'Private Higashiyama tea ceremony',
          'Nishiki Market culinary tasting',
        ],
        images: [
          'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=80',
        ],
        ratingAverage: 0,
        reviewCount: 0,
      },
      {
        providerId: provider1._id,
        destinationId: destinations[3]._id,
        title: 'Patagonia W-Circuit Guided Basecamp Trek',
        packageType: 'Activity',
        durationDays: 7,
        price: 161000,
        capacity: 8,
        status: 'active',
        description:
          'Conquer iconic Patagonian trails with certified mountain guides, comfortable refugio lodges, park permits, and Grey Glacier navigation included.',
        inclusions: [
          '6 nights mountain refugio & eco-camp stay',
          'All park entrance fees & ferry tickets',
          'Certified bilingual trekking guide',
          'All trail meals & hot dinners',
        ],
        images: [
          'https://images.unsplash.com/photo-1531761535209-180857e963b9?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
        ],
        ratingAverage: 0,
        reviewCount: 0,
      },
      {
        providerId: provider2._id,
        destinationId: destinations[4]._id,
        title: 'Ubud Bamboo Sanctuary & Island Retreat',
        packageType: 'Hotel Stay',
        durationDays: 5,
        price: 58000,
        capacity: 16,
        status: 'active',
        description:
          'Rejuvenate amidst tropical jungle ravines with daily sunrise yoga, organic farm-to-table dining, Balinese massage therapy, and a Nusa Penida day boat charter.',
        inclusions: [
          '4 nights eco-luxury jungle villa',
          'Daily yoga & sound-healing sessions',
          'Nusa Penida speedboat & snorkeling day trip',
          'Organic breakfast & 2 spa treatments',
        ],
        images: [
          'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80',
        ],
        ratingAverage: 0,
        reviewCount: 0,
      },
      {
        providerId: provider2._id,
        destinationId: destinations[5]._id,
        title: 'Pink City Haveli & Palace Immersion',
        packageType: 'Tour Package',
        durationDays: 3,
        price: 24500,
        capacity: 18,
        status: 'active',
        description:
          'Discover Jaipur’s royal palaces, stepwells, and artisan block-printing workshops while staying in a restored 19th-century courtyard haveli.',
        inclusions: [
          '2 nights heritage haveli stay with breakfast',
          'Private historian-guided fort tour',
          'Block-printing craft workshop',
          'Chauffeured AC city transfers',
        ],
        images: [
          'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80',
        ],
        ratingAverage: 0,
        reviewCount: 0,
      },
      {
        providerId: provider2._id,
        destinationId: destinations[6]._id,
        title: 'Alleppey Luxury Houseboat & Ayurveda Cruise',
        packageType: 'Hotel Stay',
        durationDays: 4,
        price: 41500,
        capacity: 12,
        status: 'active',
        description:
          'Cruise through palm-canopied canals on a private air-conditioned kettuvallam houseboat, savor authentic Karimeen fish curry, and enjoy daily Ayurvedic massages.',
        inclusions: [
          '2 nights luxury houseboat with private chef',
          '1 night heritage beach resort in Marari',
          'Full-board traditional Kerala meals',
          'Ayurvedic spa session and village canoe tour',
        ],
        images: [
          'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=80',
        ],
        ratingAverage: 4.9,
        reviewCount: 2,
      },
      {
        providerId: provider1._id,
        destinationId: destinations[7]._id,
        title: 'Goa Coastal Villa, Catamaran & Latin Quarter Trail',
        packageType: 'Tour Package',
        durationDays: 4,
        price: 30500,
        capacity: 15,
        status: 'active',
        description:
          'Private boutique Portuguese villa stay in North Goa, private sunset catamaran sailing on the Mandovi river, and walking architectural tours of Fontainhas.',
        inclusions: [
          '3 nights boutique heritage Portuguese villa',
          'Mandovi river catamaran cruise with live music',
          'Guided Fontainhas photo and culinary walk',
          'Airport transfers & scooty rental option',
        ],
        images: [
          'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1587922546307-776227941871?auto=format&fit=crop&w=1200&q=80',
        ],
        ratingAverage: 4.7,
        reviewCount: 3,
      },
      {
        providerId: provider1._id,
        destinationId: destinations[8]._id,
        title: 'Leh Ladakh High Passes & Pangong Lake Expedition',
        packageType: 'Activity',
        durationDays: 6,
        price: 67000,
        capacity: 10,
        status: 'active',
        description:
          'Drive through Khardung La pass, camp in luxury glamping tents by Pangong Tso, and explore Nubra Valley sand dunes with oxygen support and medical assistance.',
        inclusions: [
          '5 nights curated mountain hotels and Pangong luxury tents',
          'Dedicated 4x4 SUV with expert Himalayan mountain driver',
          'Inner line permits and wildlife fees',
          'All breakfasts, dinners, and oxygen cylinders',
        ],
        images: [
          'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
        ],
        ratingAverage: 5.0,
        reviewCount: 1,
      },
      {
        providerId: provider1._id,
        destinationId: destinations[12]._id,
        title: 'Rishikesh White Water Rafting & Ganga Camp',
        packageType: 'Activity',
        durationDays: 3,
        price: 18000,
        capacity: 20,
        status: 'active',
        description:
          'Experience exhilarating 24km Grade III-IV river rafting on the Ganges, cliff jumping, beach volleyball, bonfire dinners, and sunrise yoga sessions.',
        inclusions: [
          '2 nights luxury riverside swiss camp stay',
          '24km white-water rafting with imported safety gear',
          'Cliff jumping & body surfing',
          'All camp meals, evening bonfire, and barbecue',
        ],
        images: [
          'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
        ],
        ratingAverage: 4.8,
        reviewCount: 2,
      },
      {
        providerId: provider2._id,
        destinationId: destinations[13]._id,
        title: 'Andaman Radhanagar Beach & Coral Scuba Getaway',
        packageType: 'Tour Package',
        durationDays: 5,
        price: 58000,
        capacity: 12,
        status: 'active',
        description:
          'Stay at a beachfront Havelock resort, swim in the pristine crystal waters of Radhanagar Beach, and discover colorful coral life with introductory PADI scuba diving.',
        inclusions: [
          '4 nights beachfront boutique resort',
          'Makruzz luxury catamaran ferry tickets (Port Blair - Havelock)',
          '1 introductory boat scuba diving session with video/photos',
          'Elephant Beach snorkeling excursion',
        ],
        images: [
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=80',
        ],
        ratingAverage: 4.9,
        reviewCount: 1,
      },
    ]);

    // Seed Trips + Day-wise Itinerary Items for primary traveller
    const now = new Date();
    const trip1Start = new Date(now.getFullYear(), now.getMonth() + 1, 10);
    const trip1End = new Date(now.getFullYear(), now.getMonth() + 1, 14);
    const trip2Start = new Date(now.getFullYear(), now.getMonth() + 2, 4);
    const trip2End = new Date(now.getFullYear(), now.getMonth() + 2, 7);

    const [trip1, trip2] = await Trip.create([
      {
        userId: traveller._id,
        destinationId: destinations[2]._id,
        title: 'Autumn Colors in Kyoto',
        startDate: trip1Start,
        endDate: trip1End,
        travellers: {
          count: 2,
          details: [
            { name: 'Aarav Mehta', age: 31, notes: 'Window seat' },
            { name: 'Riya Mehta', age: 29, notes: 'Vegetarian meals' },
          ],
        },
        notes: 'Focus on early-morning temple visits to avoid crowds and leave afternoons open for coffee shops.',
      },
      {
        userId: traveller._id,
        destinationId: destinations[0]._id,
        title: 'Himalayan Winter Cabin Weekend',
        startDate: trip2Start,
        endDate: trip2End,
        travellers: {
          count: 3,
          details: [
            { name: 'Aarav Mehta', age: 31 },
            { name: 'Riya Mehta', age: 29 },
            { name: 'Kabir Mehta', age: 6 },
          ],
        },
        notes: 'Pack thermal layers for Solang Valley snow play.',
      },
    ]);

    await ItineraryItem.create([
      {
        tripId: trip1._id,
        dayNumber: 1,
        title: 'Arrive at Kyoto Station & Check-in at Machiya Inn',
        location: 'Nakagyo Ward, Kyoto',
        time: '14:00',
        notes: 'Drop luggage and stroll along Kamogawa River before dinner.',
        category: 'Stay',
        order: 0,
      },
      {
        tripId: trip1._id,
        dayNumber: 1,
        title: 'Gion Evening Lantern Walk & Pontocho Alley',
        location: 'Gion District',
        time: '18:30',
        notes: 'Try seasonal tofu kaiseki along Pontocho.',
        category: 'Dining',
        order: 1,
      },
      {
        tripId: trip1._id,
        dayNumber: 2,
        title: 'Sunrise Hike at Fushimi Inari Taisha',
        location: 'Fushimi Ward',
        time: '06:30',
        notes: 'Arrive before 7 AM for quiet vermilion torii gate photos.',
        category: 'Sightseeing',
        order: 0,
      },
      {
        tripId: trip1._id,
        dayNumber: 2,
        title: 'Matcha Whisking Workshop & Kiyomizu-dera',
        location: 'Higashiyama',
        time: '11:30',
        notes: 'Explore Ninenzaka stone-paved lanes.',
        category: 'Activity',
        order: 1,
      },
      {
        tripId: trip1._id,
        dayNumber: 3,
        title: 'Arashiyama Bamboo Grove & River Boat Ride',
        location: 'Arashiyama',
        time: '08:00',
        notes: 'Visit Tenryu-ji Zen garden right after.',
        category: 'Sightseeing',
        order: 0,
      },
      {
        tripId: trip2._id,
        dayNumber: 1,
        title: 'Check-in Old Manali Cedar Cabin & Cafe Hopping',
        location: 'Old Manali',
        time: '13:00',
        notes: 'Relax by the Manalsu river.',
        category: 'Stay',
        order: 0,
      },
      {
        tripId: trip2._id,
        dayNumber: 2,
        title: 'Solang Valley Gondola & Snow Activities',
        location: 'Solang Valley',
        time: '09:30',
        notes: 'Book ropeway tickets early.',
        category: 'Activity',
        order: 0,
      },
    ]);

    // Seed Bookings across statuses so Traveller, Provider & Admin dashboards are immediately rich
    const pastStart = new Date(now.getFullYear(), now.getMonth() - 2, 5);
    const pastEnd = new Date(now.getFullYear(), now.getMonth() - 2, 10);
    const pastStart2 = new Date(now.getFullYear(), now.getMonth() - 1, 12);
    const pastEnd2 = new Date(now.getFullYear(), now.getMonth() - 1, 16);
    const futureStart1 = new Date(now.getFullYear(), now.getMonth() + 1, 15);
    const futureEnd1 = new Date(now.getFullYear(), now.getMonth() + 1, 20);
    const futureStart2 = new Date(now.getFullYear(), now.getMonth() + 2, 8);
    const futureEnd2 = new Date(now.getFullYear(), now.getMonth() + 2, 12);

    const bookings = await Booking.create([
      {
        userId: traveller._id,
        packageId: packages[0]._id, // Manali
        startDate: pastStart,
        endDate: pastEnd,
        travellers: {
          count: 2,
          details: [
            { name: 'Aarav Mehta', email: 'traveller@wandercraft.dev', phone: '+91 98765 43210' },
            { name: 'Riya Mehta', email: 'riya@example.com', phone: '+91 98765 43211' },
          ],
        },
        totalAmount: 65000,
        status: 'Completed',
        paymentStatus: 'Paid (Simulated)',
        paymentMeta: {
          methodLabel: 'Simulated Card Checkout',
          simulatedTxnId: 'SIM-98A41C20',
          paidAt: pastStart,
        },
        specialRequests: 'Mountain-facing chalet room if available.',
        providerNote: 'Glad you enjoyed the Sissu Valley excursion!',
        bookingRef: 'WC-2026-MAN101',
      },
      {
        userId: traveller._id,
        packageId: packages[2]._id, // Kyoto
        startDate: futureStart1,
        endDate: futureEnd1,
        travellers: {
          count: 2,
          details: [
            { name: 'Aarav Mehta', email: 'traveller@wandercraft.dev', phone: '+91 98765 43210' },
            { name: 'Riya Mehta', email: 'riya@example.com' },
          ],
        },
        totalAmount: 242000,
        status: 'Confirmed',
        paymentStatus: 'Paid (Simulated)',
        paymentMeta: {
          methodLabel: 'Simulated UPI Checkout',
          simulatedTxnId: 'SIM-77F20B19',
          paidAt: new Date(),
        },
        specialRequests: 'Vegetarian bento preference for market tour.',
        providerNote: 'Confirmed! Your Higashiyama tea master is reserved.',
        bookingRef: 'WC-2026-KYO204',
      },
      {
        userId: traveller._id,
        packageId: packages[4]._id, // Ubud
        startDate: futureStart2,
        endDate: futureEnd2,
        travellers: {
          count: 2,
          details: [{ name: 'Aarav Mehta', email: 'traveller@wandercraft.dev' }],
        },
        totalAmount: 116000,
        status: 'Pending',
        paymentStatus: 'Paid (Simulated)',
        paymentMeta: {
          methodLabel: 'Simulated Card Checkout',
          simulatedTxnId: 'SIM-54E11D88',
          paidAt: new Date(),
        },
        specialRequests: 'Airport pickup around 2 PM.',
        bookingRef: 'WC-2026-UBD309',
      },
      {
        userId: traveller2._id,
        packageId: packages[1]._id, // Santorini
        startDate: pastStart2,
        endDate: pastEnd2,
        travellers: {
          count: 2,
          details: [{ name: 'Elena Vance', email: 'elena@wandercraft.dev' }],
        },
        totalAmount: 196000,
        status: 'Completed',
        paymentStatus: 'Paid (Simulated)',
        paymentMeta: {
          methodLabel: 'Simulated Card Checkout',
          simulatedTxnId: 'SIM-33B90A12',
          paidAt: pastStart2,
        },
        providerNote: 'Thank you for sailing with Azure Horizon!',
        bookingRef: 'WC-2026-SAN415',
      },
      {
        userId: traveller2._id,
        packageId: packages[3]._id, // Patagonia (provider1)
        startDate: futureStart2,
        endDate: new Date(now.getFullYear(), now.getMonth() + 2, 15),
        travellers: {
          count: 1,
          details: [{ name: 'Elena Vance', email: 'elena@wandercraft.dev' }],
        },
        totalAmount: 161000,
        status: 'Pending',
        paymentStatus: 'Paid (Simulated)',
        paymentMeta: {
          methodLabel: 'Simulated Wallet Checkout',
          simulatedTxnId: 'SIM-12C45F99',
          paidAt: new Date(),
        },
        specialRequests: 'Trekking poles rental needed.',
        bookingRef: 'WC-2026-PAT520',
      },
    ]);

    // Seed Reviews for completed bookings
    await Review.create([
      {
        userId: traveller._id,
        packageId: packages[0]._id,
        bookingId: bookings[0]._id,
        rating: 5,
        title: 'Unforgettable views and super smooth logistics',
        comment:
          'Summit & Shore handled every transfer seamlessly. The Atal Tunnel crossing into Sissu felt like entering another world, and our Old Manali cabin was cozy and spotless.',
      },
      {
        userId: traveller2._id,
        packageId: packages[1]._id,
        bookingId: bookings[3]._id,
        rating: 5,
        title: 'Golden hour on the caldera was pure magic',
        comment:
          'The catamaran crew was attentive, the cliffside suite view was breathtaking, and the local vineyard tasting was an unexpected highlight.',
      },
    ]);

    console.log('Seed completed successfully!');
    console.log('Demo accounts:');
    console.log('  Traveller: traveller@wandercraft.dev / Traveller@123');
    console.log('  Provider:  provider@wandercraft.dev  / Provider@123');
    console.log('  Admin:     admin@wandercraft.dev     / Admin@123');

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
};

seedDatabase();
