/**
 * Client-Side Relational Store & Security Layer
 * Manages persistence via localStorage, Web Crypto SHA-256 hashing,
 * XSS sanitization, and CRUD operations across all K-RBN entities.
 */
const Store = (() => {
    const DB_KEY = "KRBN_DATABASE_V1";
    const SESSION_KEY = "KRBN_SESSION_USER_ID";
  
    function init() {
      if (!localStorage.getItem(DB_KEY)) {
        localStorage.setItem(DB_KEY, JSON.stringify(SEED_DATA));
      }
    }
  
    function getDB() {
      init();
      return JSON.parse(localStorage.getItem(DB_KEY));
    }
  
    function saveDB(db) {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    }
  
    function resetDB() {
      localStorage.setItem(DB_KEY, JSON.stringify(SEED_DATA));
      sessionStorage.removeItem(SESSION_KEY);
    }
  
    // XSS Protection Utility
    function escapeHTML(str) {
      if (str === null || str === undefined) return "";
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }
  
    // Client-Side SHA-256 Hashing via Web Crypto API
    async function hashPassword(plainText) {
      if (window.crypto && window.crypto.subtle) {
        const encoder = new TextEncoder();
        const data = encoder.encode(plainText);
        const hashBuffer = await crypto.subtle.digest("SHA-256", data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
      }
      // Fallback hash if running over insecure file:// context where subtle crypto may be restricted
      let hash = 0;
      for (let i = 0; i < plainText.length; i++) {
        hash = ((hash << 5) - hash) + plainText.charCodeAt(i);
        hash |= 0;
      }
      return "fallback_" + Math.abs(hash).toString(16);
    }
  
    // Authentication & Session
    function getCurrentUser() {
      const userId = sessionStorage.getItem(SESSION_KEY);
      if (!userId) return null;
      const db = getDB();
      return db.users.find(u => u.id === userId) || null;
    }
  
    function setSessionUser(userId) {
      if (userId) {
        sessionStorage.setItem(SESSION_KEY, userId);
      } else {
        sessionStorage.removeItem(SESSION_KEY);
      }
    }
  
    async function registerUser(payload) {
      const db = getDB();
      const exists = db.users.some(u => u.email.toLowerCase() === payload.email.toLowerCase());
      if (exists) {
        throw new Error("An account with this email already exists.");
      }
  
      const passwordHash = await hashPassword(payload.password);
      const newUser = {
        id: "usr-" + Date.now(),
        fullName: payload.fullName.trim(),
        email: payload.email.trim().toLowerCase(),
        phone: payload.phone.trim(),
        role: payload.role,
        location: payload.location,
        communityTag: payload.communityTag || "Prefer not to say",
        passwordHash,
        createdAt: new Date().toISOString()
      };
  
      db.users.push(newUser);
  
      // If registering as a Business Owner, scaffold an initial business profile automatically
      if (newUser.role === "business") {
        db.businesses.push({
          id: "biz-" + Date.now(),
          ownerId: newUser.id,
          name: payload.businessName ? payload.businessName.trim() : `${newUser.fullName}'s Enterprise`,
          logo: "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=600&q=80",
          description: "Local enterprise registered on Kakuma Refugee Business Network. Update your profile description to attract more buyers.",
          category: payload.businessCategory || "Food and Groceries",
          location: newUser.location,
          phone: newUser.phone,
          email: newUser.email,
          hours: "Mon–Sat: 8:00 AM – 6:00 PM",
          social: "",
          verified: false,
          communityTag: newUser.communityTag,
          views: 1
        });
      }
  
      saveDB(db);
      setSessionUser(newUser.id);
      return newUser;
    }
  
    async function loginUser(email, password) {
      const db = getDB();
      const user = db.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!user) {
        throw new Error("No account found with that email address.");
      }
      if (user.passwordHash === "DEMO_PASS") {
        setSessionUser(user.id);
        return user;
      }
      const hashed = await hashPassword(password);
      if (user.passwordHash !== hashed) {
        throw new Error("Incorrect password. Please try again.");
      }
      setSessionUser(user.id);
      return user;
    }
  
    function quickLoginByEmail(email) {
      const db = getDB();
      const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (user) {
        setSessionUser(user.id);
        return user;
      }
      return null;
    }
  
    // Business CRUD
    function getBusinessByOwner(ownerId) {
      return getDB().businesses.find(b => b.ownerId === ownerId) || null;
    }
  
    function incrementBusinessViews(businessId) {
      const db = getDB();
      const biz = db.businesses.find(b => b.id === businessId);
      if (biz) {
        biz.views = (biz.views || 0) + 1;
        saveDB(db);
      }
    }
  
    function updateBusinessProfile(businessId, updates) {
      const db = getDB();
      const idx = db.businesses.findIndex(b => b.id === businessId);
      if (idx === -1) throw new Error("Business profile not found.");
      db.businesses[idx] = { ...db.businesses[idx], ...updates };
      saveDB(db);
      return db.businesses[idx];
    }
  
    function toggleBusinessVerification(businessId, isVerified) {
      const db = getDB();
      const biz = db.businesses.find(b => b.id === businessId);
      if (biz) {
        biz.verified = isVerified;
        saveDB(db);
      }
    }
  
    // Product CRUD
    function addProduct(productData) {
      const db = getDB();
      const newProd = {
        id: "prod-" + Date.now(),
        createdAt: new Date().toISOString(),
        ...productData
      };
      db.products.unshift(newProd);
      saveDB(db);
      return newProd;
    }
  
    function updateProduct(productId, updates) {
      const db = getDB();
      const idx = db.products.findIndex(p => p.id === productId);
      if (idx !== -1) {
        db.products[idx] = { ...db.products[idx], ...updates };
        saveDB(db);
      }
    }
  
    function deleteProduct(productId) {
      const db = getDB();
      db.products = db.products.filter(p => p.id !== productId);
      saveDB(db);
    }
  
    // Supplier Offers
    function addSupplierOffer(offerData) {
      const db = getDB();
      const newOffer = {
        id: "sup-" + Date.now(),
        ...offerData
      };
      db.suppliers.unshift(newOffer);
      saveDB(db);
      return newOffer;
    }
  
    // Inquiries
    function createInquiry(inquiryData) {
      const db = getDB();
      const newInq = {
        id: "inq-" + Date.now(),
        status: "Pending",
        reply: "",
        createdAt: new Date().toISOString(),
        ...inquiryData
      };
      db.inquiries.unshift(newInq);
      saveDB(db);
      return newInq;
    }
  
    function replyToInquiry(inquiryId, replyText) {
      const db = getDB();
      const inq = db.inquiries.find(i => i.id === inquiryId);
      if (inq) {
        inq.reply = replyText.trim();
        inq.status = "Responded";
        saveDB(db);
      }
    }
  
    // Partnerships
    function createPartnership(partData) {
      const db = getDB();
      const newPart = {
        id: "part-" + Date.now(),
        status: "Pending",
        createdAt: new Date().toISOString(),
        ...partData
      };
      db.partnerships.unshift(newPart);
      saveDB(db);
      return newPart;
    }
  
    function updatePartnershipStatus(partId, status) {
      const db = getDB();
      const part = db.partnerships.find(p => p.id === partId);
      if (part) {
        part.status = status;
        saveDB(db);
      }
    }
  
    // Favourites
    function toggleFavourite(userId, businessId) {
      const db = getDB();
      const existingIdx = db.favourites.findIndex(
        f => f.userId === userId && f.businessId === businessId
      );
      let added = false;
      if (existingIdx !== -1) {
        db.favourites.splice(existingIdx, 1);
      } else {
        db.favourites.push({ userId, businessId });
        added = true;
      }
      saveDB(db);
      return added;
    }
  
    // Admin: Categories & Reports
    function addCategory(name, icon = "📦") {
      const db = getDB();
      db.categories.push({ id: "cat-" + Date.now(), name: name.trim(), icon });
      saveDB(db);
    }
  
    function deleteCategory(catId) {
      const db = getDB();
      db.categories = db.categories.filter(c => c.id !== catId);
      saveDB(db);
    }
  
    function reportListing(targetType, targetName, reason, reporterEmail) {
      const db = getDB();
      db.reports.unshift({
        id: "rep-" + Date.now(),
        targetType,
        targetName,
        reason,
        reporterEmail: reporterEmail || "Anonymous Visitor",
        status: "Open",
        createdAt: new Date().toISOString()
      });
      saveDB(db);
    }
  
    function resolveReport(reportId) {
      const db = getDB();
      const rep = db.reports.find(r => r.id === reportId);
      if (rep) {
        rep.status = "Resolved";
        saveDB(db);
      }
    }
  
    return {
      init,
      getDB,
      resetDB,
      escapeHTML,
      getCurrentUser,
      setSessionUser,
      registerUser,
      loginUser,
      quickLoginByEmail,
      getBusinessByOwner,
      incrementBusinessViews,
      updateBusinessProfile,
      toggleBusinessVerification,
      addProduct,
      updateProduct,
      deleteProduct,
      addSupplierOffer,
      createInquiry,
      replyToInquiry,
      createPartnership,
      updatePartnershipStatus,
      toggleFavourite,
      addCategory,
      deleteCategory,
      reportListing,
      resolveReport
    };
  })();