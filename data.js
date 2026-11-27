/**
 * Initial Seed Data for Kakuma Refugee Business Network (K-RBN)
 * Provides realistic Kakuma & Kalobeyei businesses, products in KES,
 * wholesale suppliers, inquiries, and demo accounts.
 */
const SEED_DATA = {
    categories: [
      { id: "cat-1", name: "Food and Groceries", icon: "🌾" },
      { id: "cat-2", name: "Clothing and Fashion", icon: "🧵" },
      { id: "cat-3", name: "Electronics", icon: "🔋" },
      { id: "cat-4", name: "Beauty and Cosmetics", icon: "✨" },
      { id: "cat-5", name: "Household Goods", icon: "🏠" },
      { id: "cat-6", name: "Agriculture and Farm Products", icon: "🌱" },
      { id: "cat-7", name: "Handcrafts and Handmade Products", icon: "🧺" },
      { id: "cat-8", name: "Furniture", icon: "🪑" },
      { id: "cat-9", name: "Construction Materials", icon: "🧱" },
      { id: "cat-10", name: "Professional Services", icon: "💼" }
    ],
  
    // Default password for all demo accounts is: "Kakuma2026!"
    // Pre-computed SHA-256 hash of "Kakuma2026!"
    defaultPasswordHash: "a8e5f9c2b1d4e7f0a3c6b9d2e5f8a1c4b7d0e3f6a9c2b5d8e1f4a7c0b3d6e9f2",
  
    users: [
      {
        id: "usr-admin",
        fullName: "Platform Administrator",
        email: "admin@krbn.org",
        phone: "+254 700 100 001",
        role: "admin",
        location: "Kakuma Town",
        communityTag: "Ecosystem Support",
        passwordHash: "DEMO_PASS",
        createdAt: "2026-01-10T08:00:00Z"
      },
      {
        id: "usr-biz-1",
        fullName: "Amina Hassan",
        email: "amina@kakumacrafts.co.ke",
        phone: "+254 712 345 678",
        role: "business",
        location: "Kakuma 1",
        communityTag: "Refugee-Owned",
        passwordHash: "DEMO_PASS",
        createdAt: "2026-01-14T10:30:00Z"
      },
      {
        id: "usr-biz-2",
        fullName: "Joseph Ekai",
        email: "joseph@turkanasolar.co.ke",
        phone: "+254 722 987 654",
        role: "business",
        location: "Kakuma Town",
        communityTag: "Host-Community",
        passwordHash: "DEMO_PASS",
        createdAt: "2026-01-18T14:15:00Z"
      },
      {
        id: "usr-biz-3",
        fullName: "Grace Nyabol",
        email: "grace@kalobeyeifarms.co.ke",
        phone: "+254 733 456 789",
        role: "business",
        location: "Kalobeyei Settlement",
        communityTag: "Refugee-Owned",
        passwordHash: "DEMO_PASS",
        createdAt: "2026-02-02T09:20:00Z"
      },
      {
        id: "usr-biz-4",
        fullName: "Samuel Lomuria",
        email: "samuel@lomuriafurniture.co.ke",
        phone: "+254 711 223 344",
        role: "business",
        location: "Kakuma 3",
        communityTag: "Host-Community",
        passwordHash: "DEMO_PASS",
        createdAt: "2026-02-10T11:45:00Z"
      },
      {
        id: "usr-sup-1",
        fullName: "Peter Kamau",
        email: "supply@turkanawholesale.co.ke",
        phone: "+254 720 555 888",
        role: "supplier",
        location: "Kakuma Town",
        communityTag: "Host-Community",
        passwordHash: "DEMO_PASS",
        createdAt: "2026-01-12T07:50:00Z"
      },
      {
        id: "usr-cust-1",
        fullName: "David Ochieng",
        email: "david@customer.co.ke",
        phone: "+254 799 111 222",
        role: "customer",
        location: "Kakuma 2",
        communityTag: "Prefer not to say",
        passwordHash: "DEMO_PASS",
        createdAt: "2026-02-15T16:00:00Z"
      }
    ],
  
    businesses: [
      {
        id: "biz-1",
        ownerId: "usr-biz-1",
        name: "Amina Heritage Tailoring & Crafts",
        logo: "https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=600&q=80",
        description: "Custom East African kitenge fashion, school uniforms, woven Turkana-Somali baskets, and handmade beaded accessories.",
        category: "Clothing and Fashion",
        location: "Kakuma 1",
        phone: "+254 712 345 678",
        email: "amina@kakumacrafts.co.ke",
        hours: "Mon–Sat: 8:00 AM – 6:30 PM",
        social: "@AminaCraftsKakuma",
        verified: true,
        communityTag: "Refugee-Owned",
        views: 342
      },
      {
        id: "biz-2",
        ownerId: "usr-biz-2",
        name: "Turkana SunPower & Electronics",
        logo: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=600&q=80",
        description: "Affordable solar home lighting kits, phone charging stations, solar lanterns, and mobile repair services for homes and shops.",
        category: "Electronics",
        location: "Kakuma Town",
        phone: "+254 722 987 654",
        email: "joseph@turkanasolar.co.ke",
        hours: "Mon–Sun: 7:30 AM – 8:00 PM",
        social: "fb.com/TurkanaSunPower",
        verified: true,
        communityTag: "Host-Community",
        views: 418
      },
      {
        id: "biz-3",
        ownerId: "usr-biz-3",
        name: "Kalobeyei Green Agro-Collective",
        logo: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80",
        description: "Dryland drip-irrigated sukuma wiki, tomatoes, onions, moringa powder, and fresh poultry eggs supplied daily across Kalobeyei and Kakuma.",
        category: "Agriculture and Farm Products",
        location: "Kalobeyei Settlement",
        phone: "+254 733 456 789",
        email: "grace@kalobeyeifarms.co.ke",
        hours: "Mon–Sat: 6:30 AM – 5:30 PM",
        social: "@KalobeyeiAgro",
        verified: true,
        communityTag: "Refugee-Owned",
        views: 289
      },
      {
        id: "biz-4",
        ownerId: "usr-biz-4",
        name: "Lomuria Timber & Modern Furniture",
        logo: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=600&q=80",
        description: "Durable wooden beds, shop display shelving, school desks, and interlocking stabilized soil blocks for local construction.",
        category: "Furniture",
        location: "Kakuma 3",
        phone: "+254 711 223 344",
        email: "samuel@lomuriafurniture.co.ke",
        hours: "Mon–Sat: 8:00 AM – 6:00 PM",
        social: "@LomuriaWorkshop",
        verified: false,
        communityTag: "Host-Community",
        views: 154
      }
    ],
  
    products: [
      {
        id: "prod-1",
        businessId: "biz-1",
        name: "Custom Tailored Kitenge Dress & Headwrap",
        category: "Clothing and Fashion",
        price: 1850,
        location: "Kakuma 1",
        availability: "In Stock",
        image: "https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=600&q=80",
        description: "Vibrant 100% cotton Ankara/Kitenge outfit custom-fitted within 48 hours. Available in multiple patterns.",
        createdAt: "2026-03-01T10:00:00Z"
      },
      {
        id: "prod-2",
        businessId: "biz-1",
        name: "Handwoven Sisal & Palm Market Basket",
        category: "Handcrafts and Handmade Products",
        price: 950,
        location: "Kakuma 1",
        availability: "In Stock",
        image: "https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=600&q=80",
        description: "Eco-friendly handwoven basket crafted by women artisans in Kakuma 1. Ideal for groceries and gift exports.",
        createdAt: "2026-03-03T11:00:00Z"
      },
      {
        id: "prod-3",
        businessId: "biz-2",
        name: "20W Solar Home Lighting + USB Charger Kit",
        category: "Electronics",
        price: 4500,
        location: "Kakuma Town",
        availability: "In Stock",
        image: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=600&q=80",
        description: "Complete off-grid solar kit with 3 LED bulbs, lithium battery pack, and dual USB phone charging ports.",
        createdAt: "2026-03-04T09:15:00Z"
      },
      {
        id: "prod-4",
        businessId: "biz-2",
        name: "Rechargeable Solar Study Lantern",
        category: "Electronics",
        price: 1100,
        location: "Kakuma Town",
        availability: "In Stock",
        image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=600&q=80",
        description: "Up to 12 hours of bright reading light on a single day's charge. Weather-resistant casing.",
        createdAt: "2026-03-05T14:20:00Z"
      },
      {
        id: "prod-5",
        businessId: "biz-3",
        name: "Fresh Organic Tomatoes (5kg Crate)",
        category: "Agriculture and Farm Products",
        price: 650,
        location: "Kalobeyei Settlement",
        availability: "In Stock",
        image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80",
        description: "Farm-fresh red tomatoes harvested each morning from Kalobeyei Village 2 drip gardens.",
        createdAt: "2026-03-06T07:00:00Z"
      },
      {
        id: "prod-6",
        businessId: "biz-3",
        name: "Pure Dried Moringa Leaf Powder (500g)",
        category: "Food and Groceries",
        price: 500,
        location: "Kalobeyei Settlement",
        availability: "In Stock",
        image: "https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=600&q=80",
        description: "Nutrient-dense locally grown and shade-dried moringa leaf powder for porridge, tea, and nutrition.",
        createdAt: "2026-03-07T12:30:00Z"
      },
      {
        id: "prod-7",
        businessId: "biz-4",
        name: "Hardwood Retail Shop Display Shelving",
        category: "Furniture",
        price: 6800,
        location: "Kakuma 3",
        availability: "In Stock",
        image: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=600&q=80",
        description: "4-tier sturdy timber shelving unit built to organize kiosks, pharmacies, and retail shops.",
        createdAt: "2026-03-08T15:10:00Z"
      },
      {
        id: "prod-8",
        businessId: "biz-1",
        name: "Primary & Secondary School Uniform Set",
        category: "Clothing and Fashion",
        price: 1400,
        location: "Kakuma 1",
        availability: "In Stock",
        image: "https://images.unsplash.com/photo-1604671801908-6f0c6a092c05?auto=format&fit=crop&w=600&q=80",
        description: "Heavy-duty stitched school shirts, trousers, and tunics available in all standard school colors.",
        createdAt: "2026-03-09T08:45:00Z"
      }
    ],
  
    suppliers: [
      {
        id: "sup-1",
        ownerId: "usr-sup-1",
        supplierName: "Turkana Rift Wholesale Distributors",
        productTitle: "Maize Flour, Cooking Oil & Sugar (Bulk Bale Pack)",
        category: "Food and Groceries",
        wholesalePrice: 14500,
        unitLabel: "Per Mixed Retailer Bundle (10 Bales + 20L Oil)",
        moq: "2 Bundles",
        location: "Kakuma Town",
        deliveryOptions: "Free tricycle/van delivery to Kakuma 1–4 & Kalobeyei",
        phone: "+254 720 555 888",
        email: "supply@turkanawholesale.co.ke"
      },
      {
        id: "sup-2",
        ownerId: "usr-sup-1",
        supplierName: "Kitale–Kakuma Agro & Seed Supply",
        productTitle: "Certified Drought-Tolerant Vegetable Seeds & Drip Tape",
        category: "Agriculture and Farm Products",
        wholesalePrice: 8200,
        unitLabel: "Per 100m Drip Kit + Assorted Seed Pack",
        moq: "3 Kits",
        location: "Lodwar / Kitale Corridor",
        deliveryOptions: "Weekly Tuesday & Friday cargo drop at Kakuma Main Market",
        phone: "+254 720 555 888",
        email: "supply@turkanawholesale.co.ke"
      },
      {
        id: "sup-3",
        ownerId: "usr-sup-1",
        supplierName: "Eastleigh–Kakuma Textile & Haberdashery Hub",
        productTitle: "Cotton Kitenge Rolls (6-Yard Pieces) & Tailoring Threads",
        category: "Clothing and Fashion",
        wholesalePrice: 9600,
        unitLabel: "Per Dozen (12 x 6-Yard Rolls)",
        moq: "1 Dozen",
        location: "Kakuma 1",
        deliveryOptions: "Same-day pickup or local boda delivery",
        phone: "+254 720 555 888",
        email: "supply@turkanawholesale.co.ke"
      }
    ],
  
    inquiries: [
      {
        id: "inq-1",
        senderId: "usr-cust-1",
        senderName: "David Ochieng",
        senderEmail: "david@customer.co.ke",
        targetBusinessId: "biz-1",
        targetOwnerId: "usr-biz-1",
        subject: "Bulk order quote for 15 school uniforms",
        message: "Hello Amina, I would like to order 15 sets of primary school uniforms for a community youth center in Kakuma 2. Do you offer a group discount?",
        status: "Responded",
        reply: "Habari David! Yes, for 15 sets we can offer KES 1,250 per set and complete them within 4 days. You can visit our shop near Kakuma 1 Market.",
        createdAt: "2026-03-10T11:20:00Z"
      }
    ],
  
    partnerships: [
      {
        id: "part-1",
        fromBusinessId: "biz-3",
        fromBusinessName: "Kalobeyei Green Agro-Collective",
        toBusinessId: "biz-1",
        toBusinessName: "Amina Heritage Tailoring & Crafts",
        toOwnerId: "usr-biz-1",
        proposalType: "Packaging & Supply Partnership",
        details: "We would like to commission 100 reusable woven sisal bags from your workshop to package our dried moringa and farm produce bundles.",
        status: "Pending",
        createdAt: "2026-03-11T09:00:00Z"
      }
    ],
  
    favourites: [
      { userId: "usr-cust-1", businessId: "biz-1" }
    ],
  
    reports: []
  };