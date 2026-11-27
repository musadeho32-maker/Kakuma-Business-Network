/**
 * Main Application Controller for K-RBN
 * Handles routing, UI rendering, search/filtering, modals, and role dashboards.
 */
const App = (() => {
    let currentRoute = "home";
    let mktPage = 1;
    const MKT_PER_PAGE = 8;
    let activeDashTab = "overview";
    let activeAdminTab = "verifications";
  
    function init() {
      Store.init();
      bindNavigation();
      bindFilters();
      renderNavAuth();
      populateCategoryDropdowns();
      navigate("home");
    }
  
    // ==================== UTILITIES ====================
    function formatKES(amount) {
      return "KES " + Number(amount).toLocaleString("en-KE");
    }
  
    function showToast(message, isError = false) {
      const container = document.getElementById("toastContainer");
      const toast = document.createElement("div");
      toast.className = "toast" + (isError ? " error" : "");
      toast.textContent = message;
      container.appendChild(toast);
      setTimeout(() => toast.remove(), 3600);
    }
  
    function openModal(htmlContent) {
      const backdrop = document.getElementById("modalBackdrop");
      document.getElementById("modalBody").innerHTML = htmlContent;
      backdrop.classList.add("open");
      backdrop.setAttribute("aria-hidden", "false");
    }
  
    function closeModal() {
      const backdrop = document.getElementById("modalBackdrop");
      backdrop.classList.remove("open");
      backdrop.setAttribute("aria-hidden", "true");
    }
  
    function resetDemoDatabase() {
      Store.resetDB();
      renderNavAuth();
      populateCategoryDropdowns();
      navigate("home");
      showToast("Demo database restored to initial Kakuma dataset.");
    }
  
    // ==================== NAVIGATION & ROUTING ====================
    function bindNavigation() {
      document.querySelectorAll("[data-route]").forEach(link => {
        link.addEventListener("click", e => {
          e.preventDefault();
          const route = link.getAttribute("data-route");
          navigate(route);
          document.getElementById("mainNav").classList.remove("open");
        });
      });
  
      document.getElementById("mobileMenuBtn").addEventListener("click", () => {
        document.getElementById("mainNav").classList.toggle("open");
      });
  
      document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
      document.getElementById("modalBackdrop").addEventListener("click", e => {
        if (e.target.id === "modalBackdrop") closeModal();
      });
  
      document.getElementById("heroSearchForm").addEventListener("submit", e => {
        e.preventDefault();
        const q = document.getElementById("heroSearchInput").value;
        const cat = document.getElementById("heroCategorySelect").value;
        document.getElementById("mktSearchInput").value = q;
        document.getElementById("mktCategoryFilter").value = cat;
        mktPage = 1;
        navigate("marketplace");
      });
    }
  
    function navigate(route) {
      const user = Store.getCurrentUser();
  
      // Role Guards
      if (route === "admin" && (!user || user.role !== "admin")) {
        showToast("Administrator privileges required.", true);
        return openAuthModal("login");
      }
      if (route === "dashboard" && !user) {
        showToast("Please log in to access your dashboard.", true);
        return openAuthModal("login");
      }
  
      currentRoute = route;
      document.querySelectorAll(".view-section").forEach(sec => sec.classList.remove("active"));
      const targetSec = document.getElementById("view-" + route);
      if (targetSec) targetSec.classList.add("active");
  
      document.querySelectorAll(".nav-link").forEach(nav => {
        nav.classList.toggle("active", nav.getAttribute("data-route") === route);
      });
  
      window.scrollTo({ top: 0, behavior: "smooth" });
  
      if (route === "home") renderHome();
      if (route === "marketplace") renderMarketplace();
      if (route === "directory") renderDirectory();
      if (route === "suppliers") renderSuppliers();
      if (route === "impact") renderImpact();
      if (route === "dashboard") renderUserDashboard();
      if (route === "admin") renderAdminDashboard();
    }
  
    function renderNavAuth() {
      const container = document.getElementById("navAuthActions");
      const user = Store.getCurrentUser();
  
      if (!user) {
        container.innerHTML = `
          <button class="btn btn-outline btn-sm" onclick="App.openAuthModal('login')">Log In</button>
          <button class="btn btn-orange btn-sm" onclick="App.openAuthModal('register')">Join K-RBN</button>
        `;
        return;
      }
  
      const dashRoute = user.role === "admin" ? "admin" : "dashboard";
      const dashLabel = user.role === "admin" ? "Admin Panel" : "My Dashboard";
  
      container.innerHTML = `
        <button class="btn btn-primary btn-sm" onclick="App.navigate('${dashRoute}')">${dashLabel}</button>
        <button class="btn btn-outline btn-sm" onclick="App.logout()">Logout (${Store.escapeHTML(user.fullName.split(" ")[0])})</button>
      `;
    }
  
    function populateCategoryDropdowns() {
      const cats = Store.getDB().categories;
      const optionsHTML = `<option value="ALL">All Categories</option>` +
        cats.map(c => `<option value="${Store.escapeHTML(c.name)}">${Store.escapeHTML(c.name)}</option>`).join("");
  
      ["heroCategorySelect", "mktCategoryFilter", "dirCategoryFilter"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = optionsHTML;
      });
    }
  
    // ==================== AUTHENTICATION MODALS ====================
    function openAuthModal(mode = "login") {
      const cats = Store.getDB().categories;
      if (mode === "login") {
        openModal(`
          <h2>Log In to K-RBN</h2>
          <p style="color:var(--text-muted);margin-bottom:16px;">Access your business storefront, supplier hub, or saved inquiries.</p>
          <form id="loginForm">
            <div class="form-group">
              <label>Email Address</label>
              <input type="email" id="loginEmail" class="form-control" required placeholder="e.g. amina@kakumacrafts.co.ke" />
            </div>
            <div class="form-group">
              <label>Password</label>
              <input type="password" id="loginPass" class="form-control" required placeholder="Enter password" />
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;margin-top:8px;">Log In</button>
          </form>
          <div style="margin-top:14px;display:flex;justify-content:space-between;font-size:0.85rem;">
            <a href="#" onclick="event.preventDefault();App.openPasswordReset()">Forgot Password?</a>
            <a href="#" onclick="event.preventDefault();App.openAuthModal('register')">Create an Account</a>
          </div>
        `);
  
        document.getElementById("loginForm").addEventListener("submit", async e => {
          e.preventDefault();
          try {
            const email = document.getElementById("loginEmail").value;
            const pass = document.getElementById("loginPass").value;
            const user = await Store.loginUser(email, pass);
            closeModal();
            renderNavAuth();
            showToast(`Welcome back, ${user.fullName}!`);
            navigate(user.role === "admin" ? "admin" : "dashboard");
          } catch (err) {
            showToast(err.message, true);
          }
        });
      } else {
        openModal(`
          <h2>Create Your K-RBN Account</h2>
          <p style="color:var(--text-muted);margin-bottom:14px;">Join Kakuma's inclusive digital marketplace and business network.</p>
          <form id="registerForm">
            <div class="form-row">
              <div class="form-group">
                <label>Full Name *</label>
                <input type="text" id="regName" class="form-control" required />
              </div>
              <div class="form-group">
                <label>Phone Number *</label>
                <input type="tel" id="regPhone" class="form-control" required placeholder="+254 7..." />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Email Address *</label>
                <input type="email" id="regEmail" class="form-control" required />
              </div>
              <div class="form-group">
                <label>Password *</label>
                <input type="password" id="regPass" class="form-control" required minlength="6" />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Account Type *</label>
                <select id="regRole" class="form-control">
                  <option value="business">Business Owner</option>
                  <option value="customer">Customer / Buyer</option>
                  <option value="supplier">Supplier / Wholesaler</option>
                </select>
              </div>
              <div class="form-group">
                <label>Location *</label>
                <select id="regLocation" class="form-control">
                  <option value="Kakuma 1">Kakuma 1</option>
                  <option value="Kakuma 2">Kakuma 2</option>
                  <option value="Kakuma 3">Kakuma 3</option>
                  <option value="Kakuma 4">Kakuma 4</option>
                  <option value="Kalobeyei Settlement">Kalobeyei Settlement</option>
                  <option value="Kakuma Town">Kakuma Town</option>
                </select>
              </div>
            </div>
  
            <div id="regBusinessFields">
              <div class="form-row">
                <div class="form-group">
                  <label>Business Name</label>
                  <input type="text" id="regBizName" class="form-control" placeholder="e.g. Kakuma Star Electronics" />
                </div>
                <div class="form-group">
                  <label>Primary Sector</label>
                  <select id="regBizCat" class="form-control">
                    ${cats.map(c => `<option value="${Store.escapeHTML(c.name)}">${Store.escapeHTML(c.name)}</option>`).join("")}
                  </select>
                </div>
              </div>
            </div>
  
            <div class="form-group">
              <label>Community Background (Optional — Strictly Voluntary)</label>
              <select id="regCommunity" class="form-control">
                <option value="Prefer not to say">Prefer not to say</option>
                <option value="Refugee-Owned">Refugee Entrepreneur</option>
                <option value="Host-Community">Host-Community Entrepreneur</option>
              </select>
            </div>
  
            <div class="form-group">
              <label class="checkbox-inline">
                <input type="checkbox" required /> I agree to the K-RBN Fair Trade & Privacy Terms.
              </label>
            </div>
  
            <button type="submit" class="btn btn-green" style="width:100%;">Complete Registration</button>
          </form>
          <p style="margin-top:12px;font-size:0.85rem;text-align:center;">
            Already registered? <a href="#" onclick="event.preventDefault();App.openAuthModal('login')">Log In</a>
          </p>
        `);
  
        const roleSel = document.getElementById("regRole");
        roleSel.addEventListener("change", () => {
          document.getElementById("regBusinessFields").style.display =
            roleSel.value === "business" ? "block" : "none";
        });
  
        document.getElementById("registerForm").addEventListener("submit", async e => {
          e.preventDefault();
          try {
            const user = await Store.registerUser({
              fullName: document.getElementById("regName").value,
              phone: document.getElementById("regPhone").value,
              email: document.getElementById("regEmail").value,
              password: document.getElementById("regPass").value,
              role: roleSel.value,
              location: document.getElementById("regLocation").value,
              businessName: document.getElementById("regBizName").value,
              businessCategory: document.getElementById("regBizCat").value,
              communityTag: document.getElementById("regCommunity").value
            });
            closeModal();
            renderNavAuth();
            showToast(`Account created! Welcome to K-RBN, ${user.fullName}.`);
            navigate("dashboard");
          } catch (err) {
            showToast(err.message, true);
          }
        });
      }
    }
  
    function openPasswordReset() {
      openModal(`
        <h2>Password Recovery</h2>
        <p style="color:var(--text-muted);margin-bottom:14px;">Enter your registered email address to receive a password reset link.</p>
        <form onsubmit="event.preventDefault();App.closeModal();App.showToast('Password recovery instructions sent to your email.');">
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" class="form-control" required placeholder="you@example.com" />
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Send Recovery Link</button>
        </form>
      `);
    }
  
    function quickLogin(email) {
      const user = Store.quickLoginByEmail(email);
      if (user) {
        renderNavAuth();
        showToast(`Switched to ${user.fullName} (${user.role.toUpperCase()})`);
        navigate(user.role === "admin" ? "admin" : "dashboard");
      }
    }
  
    function logout() {
      Store.setSessionUser(null);
      renderNavAuth();
      showToast("You have been logged out.");
      navigate("home");
    }
  
    // ==================== SHARED CARD RENDERERS ====================
    function renderProductCard(prod) {
      const db = Store.getDB();
      const biz = db.businesses.find(b => b.id === prod.businessId);
      const bizName = biz ? biz.name : "Kakuma Local Seller";
      const isVerified = biz && biz.verified;
  
      return `
        <article class="card">
          <div class="card-img-wrap">
            <img src="${Store.escapeHTML(prod.image)}" alt="${Store.escapeHTML(prod.name)}" loading="lazy" />
            <span class="badge-overlay">${Store.escapeHTML(prod.category)}</span>
            <span class="badge-stock ${prod.availability === "Out of Stock" ? "out" : ""}">
              ${Store.escapeHTML(prod.availability)}
            </span>
          </div>
          <div class="card-body">
            <h3 class="card-title">${Store.escapeHTML(prod.name)}</h3>
            <div class="card-price">${formatKES(prod.price)}</div>
            <div class="card-meta">
              <span>🏪 <strong>${Store.escapeHTML(bizName)}</strong> ${isVerified ? "✔" : ""}</span>
              <span>📍 ${Store.escapeHTML(prod.location)}</span>
            </div>
            <p class="card-desc">${Store.escapeHTML(prod.description.slice(0, 92))}${prod.description.length > 92 ? "…" : ""}</p>
            <div class="card-actions">
              <button class="btn btn-outline btn-sm" onclick="App.openProductModal('${prod.id}')">Details</button>
              <button class="btn btn-primary btn-sm" onclick="App.openInquiryModal('${prod.businessId}', '${Store.escapeHTML(prod.name)}')">Inquire</button>
            </div>
          </div>
        </article>
      `;
    }
  
    function renderBusinessCard(biz) {
      const user = Store.getCurrentUser();
      const db = Store.getDB();
      const isFav = user && db.favourites.some(f => f.userId === user.id && f.businessId === biz.id);
  
      return `
        <article class="card">
          <div class="card-img-wrap">
            <img src="${Store.escapeHTML(biz.logo)}" alt="${Store.escapeHTML(biz.name)}" loading="lazy" />
            <span class="badge-overlay">${Store.escapeHTML(biz.category)}</span>
          </div>
          <div class="card-body">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">
              <h3 class="card-title" style="margin:0;">${Store.escapeHTML(biz.name)}</h3>
              ${biz.verified
                ? `<span class="verified-badge">✔ Verified</span>`
                : `<span class="unverified-badge">Pending Review</span>`}
            </div>
            <div class="card-meta">
              <span>📍 ${Store.escapeHTML(biz.location)} • 🕒 ${Store.escapeHTML(biz.hours)}</span>
              <span>📞 ${Store.escapeHTML(biz.phone)}</span>
            </div>
            <p class="card-desc">${Store.escapeHTML(biz.description)}</p>
            <div class="card-actions">
              <button class="btn btn-outline btn-sm" onclick="App.openBusinessModal('${biz.id}')">Profile</button>
              <button class="btn btn-green btn-sm" onclick="App.openPartnershipModal('${biz.id}')">Partner</button>
              <button class="btn btn-outline btn-sm" title="Save Favourite" onclick="App.handleFavourite('${biz.id}')">
                ${isFav ? "★ Saved" : "☆ Save"}
              </button>
            </div>
          </div>
        </article>
      `;
    }
  
    // ==================== VIEW RENDERERS ====================
    function renderHome() {
      const db = Store.getDB();
      const connectionsCount = db.inquiries.length + db.partnerships.length + db.suppliers.length * 4;
  
      document.getElementById("homeStatsGrid").innerHTML = `
        <div class="pulse-item">
          <div class="pulse-value">${db.businesses.length}</div>
          <div class="pulse-label">Registered Enterprises</div>
        </div>
        <div class="pulse-item">
          <div class="pulse-value">${db.products.length}</div>
          <div class="pulse-label">Active Listings</div>
        </div>
        <div class="pulse-item">
          <div class="pulse-value">${db.suppliers.length}</div>
          <div class="pulse-label">Wholesale Suppliers</div>
        </div>
        <div class="pulse-item">
          <div class="pulse-value">${connectionsCount}</div>
          <div class="pulse-label">Market Connections</div>
        </div>
      `;
  
      document.getElementById("homeCategoriesGrid").innerHTML = db.categories.map(cat => {
        const count = db.products.filter(p => p.category === cat.name).length;
        return `
          <div class="category-tile" onclick="App.filterMarketplaceByCategory('${Store.escapeHTML(cat.name)}')">
            <div class="category-icon">${cat.icon}</div>
            <div class="category-info">
              <h4>${Store.escapeHTML(cat.name)}</h4>
              <span>${count} listing${count === 1 ? "" : "s"}</span>
            </div>
          </div>
        `;
      }).join("");
  
      const verifiedBusinesses = db.businesses.filter(b => b.verified).slice(0, 3);
      document.getElementById("homeFeaturedBusinesses").innerHTML =
        verifiedBusinesses.map(renderBusinessCard).join("");
  
      document.getElementById("homePopularProducts").innerHTML =
        db.products.slice(0, 4).map(renderProductCard).join("");
    }
  
    function filterMarketplaceByCategory(categoryName) {
      document.getElementById("mktCategoryFilter").value = categoryName;
      mktPage = 1;
      navigate("marketplace");
    }
  
    function bindFilters() {
      ["mktSearchInput", "mktCategoryFilter", "mktLocationFilter", "mktSortSelect"].forEach(id => {
        document.getElementById(id).addEventListener("input", () => {
          mktPage = 1;
          renderMarketplace();
        });
      });
  
      document.getElementById("mktResetBtn").addEventListener("click", () => {
        document.getElementById("mktSearchInput").value = "";
        document.getElementById("mktCategoryFilter").value = "ALL";
        document.getElementById("mktLocationFilter").value = "ALL";
        document.getElementById("mktSortSelect").value = "newest";
        mktPage = 1;
        renderMarketplace();
      });
  
      ["dirSearchInput", "dirCategoryFilter", "dirLocationFilter", "dirVerifiedOnly"].forEach(id => {
        document.getElementById(id).addEventListener("input", renderDirectory);
      });
  
      ["supSearchInput", "supLocationFilter"].forEach(id => {
        document.getElementById(id).addEventListener("input", renderSuppliers);
      });
    }
  
    function renderMarketplace() {
      const db = Store.getDB();
      const query = document.getElementById("mktSearchInput").value.trim().toLowerCase();
      const cat = document.getElementById("mktCategoryFilter").value;
      const loc = document.getElementById("mktLocationFilter").value;
      const sort = document.getElementById("mktSortSelect").value;
  
      let items = db.products.filter(p => {
        const matchQuery = !query ||
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query);
        const matchCat = cat === "ALL" || p.category === cat;
        const matchLoc = loc === "ALL" || p.location === loc;
        return matchQuery && matchCat && matchLoc;
      });
  
      if (sort === "price-asc") items.sort((a, b) => a.price - b.price);
      if (sort === "price-desc") items.sort((a, b) => b.price - a.price);
  
      const totalItems = items.length;
      const totalPages = Math.max(1, Math.ceil(totalItems / MKT_PER_PAGE));
      if (mktPage > totalPages) mktPage = totalPages;
  
      const startIdx = (mktPage - 1) * MKT_PER_PAGE;
      const paginated = items.slice(startIdx, startIdx + MKT_PER_PAGE);
  
      document.getElementById("mktResultsMeta").textContent =
        `Showing ${paginated.length} of ${totalItems} product${totalItems === 1 ? "" : "s"}`;
  
      const grid = document.getElementById("marketplaceGrid");
      if (paginated.length === 0) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>No matching products found</h3><p>Try clearing your filters or searching a broader term.</p></div>`;
      } else {
        grid.innerHTML = paginated.map(renderProductCard).join("");
      }
  
      const pagBar = document.getElementById("mktPagination");
      if (totalPages <= 1) {
        pagBar.innerHTML = "";
      } else {
        let btns = "";
        for (let i = 1; i <= totalPages; i++) {
          btns += `<button class="btn btn-sm ${i === mktPage ? "btn-primary" : "btn-outline"}" onclick="App.goToMktPage(${i})">${i}</button>`;
        }
        pagBar.innerHTML = btns;
      }
    }
  
    function goToMktPage(page) {
      mktPage = page;
      renderMarketplace();
    }
  
    function renderDirectory() {
      const db = Store.getDB();
      const query = document.getElementById("dirSearchInput").value.trim().toLowerCase();
      const cat = document.getElementById("dirCategoryFilter").value;
      const loc = document.getElementById("dirLocationFilter").value;
      const verifiedOnly = document.getElementById("dirVerifiedOnly").checked;
  
      const filtered = db.businesses.filter(b => {
        const matchQ = !query || b.name.toLowerCase().includes(query) || b.description.toLowerCase().includes(query);
        const matchC = cat === "ALL" || b.category === cat;
        const matchL = loc === "ALL" || b.location === loc;
        const matchV = !verifiedOnly || b.verified;
        return matchQ && matchC && matchL && matchV;
      });
  
      const grid = document.getElementById("directoryGrid");
      grid.innerHTML = filtered.length
        ? filtered.map(renderBusinessCard).join("")
        : `<div class="empty-state" style="grid-column:1/-1;"><h3>No businesses match your criteria</h3></div>`;
    }
  
    function renderSuppliers() {
      const db = Store.getDB();
      const query = document.getElementById("supSearchInput").value.trim().toLowerCase();
      const loc = document.getElementById("supLocationFilter").value;
  
      const filtered = db.suppliers.filter(s => {
        const matchQ = !query || s.productTitle.toLowerCase().includes(query) || s.supplierName.toLowerCase().includes(query);
        const matchL = loc === "ALL" || s.location === loc;
        return matchQ && matchL;
      });
  
      const grid = document.getElementById("suppliersGrid");
      grid.innerHTML = filtered.map(sup => `
        <article class="card">
          <div class="card-body">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span class="verified-badge">Wholesale Offer</span>
              <span style="font-size:0.82rem;color:var(--text-muted);">📍 ${Store.escapeHTML(sup.location)}</span>
            </div>
            <h3 class="card-title">${Store.escapeHTML(sup.productTitle)}</h3>
            <div class="card-price">${formatKES(sup.wholesalePrice)} <span style="font-size:0.8rem;font-weight:500;color:var(--text-muted);">(${Store.escapeHTML(sup.unitLabel)})</span></div>
            <div class="card-meta">
              <span>🏢 <strong>Supplier:</strong> ${Store.escapeHTML(sup.supplierName)}</span>
              <span>📦 <strong>Minimum Order (MOQ):</strong> ${Store.escapeHTML(sup.moq)}</span>
              <span>🚚 <strong>Logistics:</strong> ${Store.escapeHTML(sup.deliveryOptions)}</span>
              <span>📞 <strong>Direct Line:</strong> ${Store.escapeHTML(sup.phone)}</span>
            </div>
            <div class="card-actions">
              <button class="btn btn-green" onclick="App.openWholesaleInquiryModal('${sup.id}')">Request Wholesale Order</button>
            </div>
          </div>
        </article>
      `).join("");
    }
  
    function renderImpact() {
      const db = Store.getDB();
      const refugeeCount = db.businesses.filter(b => b.communityTag === "Refugee-Owned").length;
      const hostCount = db.businesses.filter(b => b.communityTag === "Host-Community").length;
      const b2bCount = db.partnerships.length + db.suppliers.length;
  
      document.getElementById("impactKpiRow").innerHTML = `
        <div class="kpi-box green">
          <div class="kpi-num">${refugeeCount}</div>
          <div class="kpi-label">Refugee-Owned Businesses (Declared)</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-num">${hostCount}</div>
          <div class="kpi-label">Host-Community Businesses</div>
        </div>
        <div class="kpi-box orange">
          <div class="kpi-num">${db.businesses.length}</div>
          <div class="kpi-label">Total Active Enterprises</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-num">${db.products.length}</div>
          <div class="kpi-label">Marketplace Products</div>
        </div>
        <div class="kpi-box green">
          <div class="kpi-num">${b2bCount}</div>
          <div class="kpi-label">B2B & Supply Connections</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-num">${db.inquiries.length}</div>
          <div class="kpi-label">Customer Inquiries</div>
        </div>
      `;
  
      ImpactCharts.drawCommunityDonut("communityChart", db.businesses);
      ImpactCharts.drawCategoryBars("categoryChart", db.products);
    }
  
    // ==================== INTERACTIVE ACTION MODALS ====================
    function openProductModal(productId) {
      const db = Store.getDB();
      const prod = db.products.find(p => p.id === productId);
      if (!prod) return;
      const biz = db.businesses.find(b => b.id === prod.businessId);
  
      openModal(`
        <img src="${Store.escapeHTML(prod.image)}" alt="${Store.escapeHTML(prod.name)}" style="width:100%;height:230px;object-fit:cover;border-radius:8px;margin-bottom:14px;" />
        <span class="verified-badge">${Store.escapeHTML(prod.category)}</span>
        <h2 style="margin:8px 0;">${Store.escapeHTML(prod.name)}</h2>
        <div class="card-price" style="font-size:1.4rem;">${formatKES(prod.price)}</div>
        <p style="margin-bottom:14px;color:var(--text-muted);">${Store.escapeHTML(prod.description)}</p>
        <div style="background:var(--bg-page);padding:12px;border-radius:8px;margin-bottom:16px;font-size:0.9rem;">
          <div><strong>Seller:</strong> ${biz ? Store.escapeHTML(biz.name) : "Local Seller"} ${biz && biz.verified ? "✔ Verified" : ""}</div>
          <div><strong>Location:</strong> ${Store.escapeHTML(prod.location)}</div>
          <div><strong>Phone:</strong> ${biz ? Store.escapeHTML(biz.phone) : "N/A"}</div>
        </div>
        <div style="display:flex;gap:10px;">
          <button class="btn btn-primary" style="flex:1;" onclick="App.openInquiryModal('${prod.businessId}', '${Store.escapeHTML(prod.name)}')">Send Product Inquiry</button>
          <button class="btn btn-outline" onclick="App.openReportModal('Product', '${Store.escapeHTML(prod.name)}')">Report</button>
        </div>
      `);
    }
  
    function openBusinessModal(businessId) {
      const db = Store.getDB();
      const biz = db.businesses.find(b => b.id === businessId);
      if (!biz) return;
  
      Store.incrementBusinessViews(businessId);
      const bizProducts = db.products.filter(p => p.businessId === businessId);
  
      openModal(`
        <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px;">
          <img src="${Store.escapeHTML(biz.logo)}" alt="${Store.escapeHTML(biz.name)}" style="width:72px;height:72px;border-radius:10px;object-fit:cover;" />
          <div>
            <h2 style="margin-bottom:4px;">${Store.escapeHTML(biz.name)}</h2>
            ${biz.verified ? `<span class="verified-badge">✔ Verified K-RBN Enterprise</span>` : `<span class="unverified-badge">Verification Pending</span>`}
          </div>
        </div>
        <p style="margin-bottom:14px;">${Store.escapeHTML(biz.description)}</p>
        <div style="background:var(--bg-page);padding:12px;border-radius:8px;font-size:0.88rem;margin-bottom:16px;">
          <div><strong>Sector:</strong> ${Store.escapeHTML(biz.category)}</div>
          <div><strong>Location:</strong> ${Store.escapeHTML(biz.location)}</div>
          <div><strong>Operating Hours:</strong> ${Store.escapeHTML(biz.hours)}</div>
          <div><strong>Contact:</strong> ${Store.escapeHTML(biz.phone)} | ${Store.escapeHTML(biz.email)}</div>
          ${biz.social ? `<div><strong>Social:</strong> ${Store.escapeHTML(biz.social)}</div>` : ""}
        </div>
        <h4 style="margin-bottom:8px;">Products & Services (${bizProducts.length})</h4>
        <ul style="margin-left:18px;margin-bottom:16px;font-size:0.9rem;">
          ${bizProducts.map(p => `<li>${Store.escapeHTML(p.name)} — <strong>${formatKES(p.price)}</strong></li>`).join("") || "<li>No individual listings posted yet.</li>"}
        </ul>
        <div style="display:flex;gap:10px;">
          <button class="btn btn-primary" style="flex:1;" onclick="App.openInquiryModal('${biz.id}', 'General Business Inquiry')">Contact Business</button>
          <button class="btn btn-green" style="flex:1;" onclick="App.openPartnershipModal('${biz.id}')">Propose Partnership</button>
        </div>
      `);
    }
  
    function openInquiryModal(businessId, subjectPrefill = "") {
      const db = Store.getDB();
      const biz = db.businesses.find(b => b.id === businessId);
      if (!biz) return;
      const user = Store.getCurrentUser();
  
      openModal(`
        <h2>Contact ${Store.escapeHTML(biz.name)}</h2>
        <p style="color:var(--text-muted);margin-bottom:14px;">Send a direct inquiry. The seller will respond in your K-RBN dashboard.</p>
        <form id="inquiryForm">
          <div class="form-row">
            <div class="form-group">
              <label>Your Name *</label>
              <input type="text" id="inqName" class="form-control" required value="${user ? Store.escapeHTML(user.fullName) : ""}" />
            </div>
            <div class="form-group">
              <label>Your Email *</label>
              <input type="email" id="inqEmail" class="form-control" required value="${user ? Store.escapeHTML(user.email) : ""}" />
            </div>
          </div>
          <div class="form-group">
            <label>Subject / Product *</label>
            <input type="text" id="inqSubject" class="form-control" required value="${Store.escapeHTML(subjectPrefill)}" />
          </div>
          <div class="form-group">
            <label>Message / Quantity Needed *</label>
            <textarea id="inqMessage" class="form-control" rows="4" required placeholder="State quantity, delivery location in Kakuma, or questions..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Send Inquiry</button>
        </form>
      `);
  
      document.getElementById("inquiryForm").addEventListener("submit", e => {
        e.preventDefault();
        Store.createInquiry({
          senderId: user ? user.id : "guest",
          senderName: document.getElementById("inqName").value,
          senderEmail: document.getElementById("inqEmail").value,
          targetBusinessId: biz.id,
          targetOwnerId: biz.ownerId,
          subject: document.getElementById("inqSubject").value,
          message: document.getElementById("inqMessage").value
        });
        closeModal();
        showToast("Inquiry sent successfully to " + biz.name + "!");
      });
    }
  
    function openWholesaleInquiryModal(supplierId) {
      const db = Store.getDB();
      const sup = db.suppliers.find(s => s.id === supplierId);
      if (!sup) return;
      const user = Store.getCurrentUser();
  
      openModal(`
        <h2>Wholesale Order Inquiry</h2>
        <p style="color:var(--text-muted);margin-bottom:14px;"><strong>${Store.escapeHTML(sup.supplierName)}</strong> • MOQ: ${Store.escapeHTML(sup.moq)}</p>
        <form id="wholesaleInqForm">
          <div class="form-row">
            <div class="form-group">
              <label>Retailer / Buyer Name *</label>
              <input type="text" id="wsName" class="form-control" required value="${user ? Store.escapeHTML(user.fullName) : ""}" />
            </div>
            <div class="form-group">
              <label>Email or Phone *</label>
              <input type="text" id="wsContact" class="form-control" required value="${user ? Store.escapeHTML(user.email) : ""}" />
            </div>
          </div>
          <div class="form-group">
            <label>Order Quantity & Delivery Location *</label>
            <textarea id="wsMsg" class="form-control" rows="4" required placeholder="e.g. Requesting 3 bundles of ${Store.escapeHTML(sup.productTitle)} delivered to Kakuma 2 Market..."></textarea>
          </div>
          <button type="submit" class="btn btn-green" style="width:100%;">Submit Wholesale Request</button>
        </form>
      `);
  
      document.getElementById("wholesaleInqForm").addEventListener("submit", e => {
        e.preventDefault();
        Store.createInquiry({
          senderId: user ? user.id : "guest",
          senderName: document.getElementById("wsName").value,
          senderEmail: document.getElementById("wsContact").value,
          targetBusinessId: sup.id,
          targetOwnerId: sup.ownerId,
          subject: "Wholesale Order: " + sup.productTitle,
          message: document.getElementById("wsMsg").value
        });
        closeModal();
        showToast("Wholesale inquiry sent to " + sup.supplierName + "!");
      });
    }
  
    function openPartnershipModal(targetBusinessId) {
      const user = Store.getCurrentUser();
      if (!user) {
        showToast("Please log in as a Business Owner or Supplier to propose partnerships.", true);
        return openAuthModal("login");
      }
  
      const db = Store.getDB();
      const targetBiz = db.businesses.find(b => b.id === targetBusinessId);
      const myBiz = Store.getBusinessByOwner(user.id);
      const senderBizName = myBiz ? myBiz.name : user.fullName + " (" + user.role + ")";
  
      openModal(`
        <h2>Propose Business Collaboration</h2>
        <p style="color:var(--text-muted);margin-bottom:14px;">Partnering with <strong>${Store.escapeHTML(targetBiz.name)}</strong></p>
        <form id="partnershipForm">
          <div class="form-group">
            <label>Collaboration Type</label>
            <select id="partType" class="form-control">
              <option value="Supply & Distribution">Supply & Distribution</option>
              <option value="Joint Bulk Purchasing">Joint Bulk Purchasing</option>
              <option value="Co-Marketing & Retail Display">Co-Marketing & Retail Display</option>
              <option value="Subcontracting / Production">Subcontracting / Production</option>
            </select>
          </div>
          <div class="form-group">
            <label>Collaboration Proposal Details *</label>
            <textarea id="partDetails" class="form-control" rows="4" required placeholder="Describe how both enterprises can work together..."></textarea>
          </div>
          <button type="submit" class="btn btn-green" style="width:100%;">Send Partnership Request</button>
        </form>
      `);
  
      document.getElementById("partnershipForm").addEventListener("submit", e => {
        e.preventDefault();
        Store.createPartnership({
          fromBusinessId: myBiz ? myBiz.id : user.id,
          fromBusinessName: senderBizName,
          toBusinessId: targetBiz.id,
          toBusinessName: targetBiz.name,
          toOwnerId: targetBiz.ownerId,
          proposalType: document.getElementById("partType").value,
          details: document.getElementById("partDetails").value
        });
        closeModal();
        showToast("Partnership proposal sent to " + targetBiz.name + "!");
      });
    }
  
    function handleFavourite(businessId) {
      const user = Store.getCurrentUser();
      if (!user) {
        showToast("Log in to save favourite businesses.", true);
        return openAuthModal("login");
      }
      const added = Store.toggleFavourite(user.id, businessId);
      showToast(added ? "Added to your saved businesses." : "Removed from saved businesses.");
      if (currentRoute === "directory") renderDirectory();
      if (currentRoute === "home") renderHome();
    }
  
    function openReportModal(targetType, targetName) {
      const user = Store.getCurrentUser();
      openModal(`
        <h2>Report Listing</h2>
        <p style="color:var(--text-muted);margin-bottom:14px;">Flag <strong>${Store.escapeHTML(targetName)}</strong> for administrator review.</p>
        <form id="reportForm">
          <div class="form-group">
            <label>Reason for Report *</label>
            <textarea id="reportReason" class="form-control" rows="3" required placeholder="Describe pricing issue, inaccurate info, or policy concern..."></textarea>
          </div>
          <button type="submit" class="btn btn-danger" style="width:100%;">Submit Report</button>
        </form>
      `);
  
      document.getElementById("reportForm").addEventListener("submit", e => {
        e.preventDefault();
        Store.reportListing(
          targetType,
          targetName,
          document.getElementById("reportReason").value,
          user ? user.email : "Guest Visitor"
        );
        closeModal();
        showToast("Report submitted to K-RBN administrators.");
      });
    }
  
    // ==================== USER / BUSINESS / SUPPLIER DASHBOARD ====================
    function renderUserDashboard() {
      const user = Store.getCurrentUser();
      if (!user) return;
      const db = Store.getDB();
      const container = document.getElementById("dashboardContainer");
  
      if (user.role === "business") {
        const biz = Store.getBusinessByOwner(user.id);
        const myProducts = biz ? db.products.filter(p => p.businessId === biz.id) : [];
        const myInquiries = db.inquiries.filter(i => i.targetOwnerId === user.id);
        const myPartnerships = db.partnerships.filter(p => p.toOwnerId === user.id);
  
        container.innerHTML = `
          <div class="dash-header">
            <div>
              <h2>${biz ? Store.escapeHTML(biz.name) : Store.escapeHTML(user.fullName)}</h2>
              <p style="color:var(--text-muted);">Business Owner Dashboard • ${biz && biz.verified ? "✔ Verified Enterprise" : "⏳ Pending Admin Verification"}</p>
            </div>
            <button class="btn btn-green" onclick="App.openProductFormModal()">+ Add New Product</button>
          </div>
  
          <div class="kpi-row">
            <div class="kpi-box"><div class="kpi-num">${myProducts.length}</div><div class="kpi-label">Active Products</div></div>
            <div class="kpi-box green"><div class="kpi-num">${myInquiries.length}</div><div class="kpi-label">Customer Inquiries</div></div>
            <div class="kpi-box orange"><div class="kpi-num">${biz ? biz.views : 0}</div><div class="kpi-label">Profile Views</div></div>
            <div class="kpi-box"><div class="kpi-num">${myPartnerships.length}</div><div class="kpi-label">Partnership Requests</div></div>
          </div>
  
          <div class="tab-bar">
            <button class="tab-btn ${activeDashTab === "overview" ? "active" : ""}" onclick="App.switchDashTab('overview')">Products (${myProducts.length})</button>
            <button class="tab-btn ${activeDashTab === "inquiries" ? "active" : ""}" onclick="App.switchDashTab('inquiries')">Inquiries (${myInquiries.length})</button>
            <button class="tab-btn ${activeDashTab === "partnerships" ? "active" : ""}" onclick="App.switchDashTab('partnerships')">Partnerships (${myPartnerships.length})</button>
            <button class="tab-btn ${activeDashTab === "profile" ? "active" : ""}" onclick="App.switchDashTab('profile')">Edit Business Profile</button>
          </div>
  
          <div id="dashTabContent"></div>
        `;
  
        const tabArea = document.getElementById("dashTabContent");
        if (activeDashTab === "overview") {
          tabArea.innerHTML = `
            <div class="table-responsive">
              <table>
                <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  ${myProducts.map(p => `
                    <tr>
                      <td><strong>${Store.escapeHTML(p.name)}</strong></td>
                      <td>${Store.escapeHTML(p.category)}</td>
                      <td>${formatKES(p.price)}</td>
                      <td>${Store.escapeHTML(p.availability)}</td>
                      <td>
                        <button class="btn btn-outline btn-sm" onclick="App.openProductFormModal('${p.id}')">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="App.handleDeleteProduct('${p.id}')">Delete</button>
                      </td>
                    </tr>
                  `).join("") || `<tr><td colspan="5">No products listed yet. Click "+ Add New Product" to start selling.</td></tr>`}
                </tbody>
              </table>
            </div>
          `;
        } else if (activeDashTab === "inquiries") {
          tabArea.innerHTML = myInquiries.map(inq => `
            <div class="card" style="padding:18px;margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <strong>${Store.escapeHTML(inq.subject)}</strong>
                <span class="status-pill status-${inq.status.toLowerCase()}">${inq.status}</span>
              </div>
              <p style="font-size:0.84rem;color:var(--text-muted);margin-bottom:8px;">From: ${Store.escapeHTML(inq.senderName)} (${Store.escapeHTML(inq.senderEmail)})</p>
              <p style="margin-bottom:10px;">${Store.escapeHTML(inq.message)}</p>
              ${inq.reply
                ? `<div style="background:var(--green-light);padding:10px;border-radius:6px;font-size:0.88rem;"><strong>Your Reply:</strong> ${Store.escapeHTML(inq.reply)}</div>`
                : `<form onsubmit="event.preventDefault();App.handleReplyInquiry('${inq.id}', this.querySelector('input').value)" style="display:flex;gap:8px;">
                    <input type="text" class="form-control" required placeholder="Write your response to buyer..." />
                    <button type="submit" class="btn btn-primary btn-sm">Reply</button>
                   </form>`}
            </div>
          `).join("") || `<div class="empty-state">No customer inquiries received yet.</div>`;
        } else if (activeDashTab === "partnerships") {
          tabArea.innerHTML = myPartnerships.map(part => `
            <div class="card" style="padding:18px;margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <strong>${Store.escapeHTML(part.fromBusinessName)} — ${Store.escapeHTML(part.proposalType)}</strong>
                <span class="status-pill status-${part.status.toLowerCase()}">${part.status}</span>
              </div>
              <p style="margin-bottom:12px;">${Store.escapeHTML(part.details)}</p>
              ${part.status === "Pending" ? `
                <div style="display:flex;gap:8px;">
                  <button class="btn btn-green btn-sm" onclick="App.handlePartnershipDecision('${part.id}', 'Accepted')">Accept Partnership</button>
                  <button class="btn btn-outline btn-sm" onclick="App.handlePartnershipDecision('${part.id}', 'Rejected')">Decline</button>
                </div>
              ` : ""}
            </div>
          `).join("") || `<div class="empty-state">No incoming partnership proposals yet.</div>`;
        } else if (activeDashTab === "profile" && biz) {
          tabArea.innerHTML = `
            <form id="editBizProfileForm" class="card" style="padding:22px;max-width:720px;">
              <div class="form-row">
                <div class="form-group">
                  <label>Business Name</label>
                  <input type="text" id="profName" class="form-control" required value="${Store.escapeHTML(biz.name)}" />
                </div>
                <div class="form-group">
                  <label>Category</label>
                  <select id="profCat" class="form-control">
                    ${db.categories.map(c => `<option value="${Store.escapeHTML(c.name)}" ${c.name === biz.category ? "selected" : ""}>${Store.escapeHTML(c.name)}</option>`).join("")}
                  </select>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>Location</label>
                  <input type="text" id="profLoc" class="form-control" required value="${Store.escapeHTML(biz.location)}" />
                </div>
                <div class="form-group">
                  <label>Operating Hours</label>
                  <input type="text" id="profHours" class="form-control" value="${Store.escapeHTML(biz.hours)}" />
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>Phone Number</label>
                  <input type="text" id="profPhone" class="form-control" value="${Store.escapeHTML(biz.phone)}" />
                </div>
                <div class="form-group">
                  <label>Social Handle / Link</label>
                  <input type="text" id="profSocial" class="form-control" value="${Store.escapeHTML(biz.social || "")}" />
                </div>
              </div>
              <div class="form-group">
                <label>Logo Image URL</label>
                <input type="url" id="profLogo" class="form-control" value="${Store.escapeHTML(biz.logo)}" />
              </div>
              <div class="form-group">
                <label>Business Description</label>
                <textarea id="profDesc" class="form-control" rows="3">${Store.escapeHTML(biz.description)}</textarea>
              </div>
              <button type="submit" class="btn btn-primary">Save Business Profile</button>
            </form>
          `;
  
          document.getElementById("editBizProfileForm").addEventListener("submit", e => {
            e.preventDefault();
            Store.updateBusinessProfile(biz.id, {
              name: document.getElementById("profName").value,
              category: document.getElementById("profCat").value,
              location: document.getElementById("profLoc").value,
              hours: document.getElementById("profHours").value,
              phone: document.getElementById("profPhone").value,
              social: document.getElementById("profSocial").value,
              logo: document.getElementById("profLogo").value,
              description: document.getElementById("profDesc").value
            });
            showToast("Business profile updated!");
            renderUserDashboard();
          });
        }
      } else if (user.role === "supplier") {
        const myOffers = db.suppliers.filter(s => s.ownerId === user.id);
        const myInquiries = db.inquiries.filter(i => i.targetOwnerId === user.id);
  
        container.innerHTML = `
          <div class="dash-header">
            <div>
              <h2>Supplier & Wholesale Portal — ${Store.escapeHTML(user.fullName)}</h2>
              <p style="color:var(--text-muted);">Manage bulk inventory listings and retailer procurement inquiries</p>
            </div>
            <button class="btn btn-green" onclick="App.openAddWholesaleModal()">+ Publish Wholesale Offer</button>
          </div>
  
          <div class="kpi-row">
            <div class="kpi-box green"><div class="kpi-num">${myOffers.length}</div><div class="kpi-label">Active Wholesale Offers</div></div>
            <div class="kpi-box"><div class="kpi-num">${myInquiries.length}</div><div class="kpi-label">Retailer Inquiries</div></div>
          </div>
  
          <h3 style="margin-bottom:12px;">Your Published Wholesale Offers</h3>
          <div class="table-responsive" style="margin-bottom:26px;">
            <table>
              <thead><tr><th>Product Bundle</th><th>Wholesale Price</th><th>MOQ</th><th>Supply Hub</th></tr></thead>
              <tbody>
                ${myOffers.map(o => `
                  <tr>
                    <td><strong>${Store.escapeHTML(o.productTitle)}</strong></td>
                    <td>${formatKES(o.wholesalePrice)} (${Store.escapeHTML(o.unitLabel)})</td>
                    <td>${Store.escapeHTML(o.moq)}</td>
                    <td>${Store.escapeHTML(o.location)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
  
          <h3 style="margin-bottom:12px;">Retailer Procurement Inquiries</h3>
          ${myInquiries.map(inq => `
            <div class="card" style="padding:16px;margin-bottom:12px;">
              <strong>${Store.escapeHTML(inq.subject)}</strong> — From: ${Store.escapeHTML(inq.senderName)} (${Store.escapeHTML(inq.senderEmail)})
              <p style="margin:8px 0;">${Store.escapeHTML(inq.message)}</p>
              ${inq.reply
                ? `<div style="background:var(--green-light);padding:8px;border-radius:6px;"><strong>Replied:</strong> ${Store.escapeHTML(inq.reply)}</div>`
                : `<form onsubmit="event.preventDefault();App.handleReplyInquiry('${inq.id}', this.querySelector('input').value)" style="display:flex;gap:8px;">
                    <input type="text" class="form-control" required placeholder="Reply with stock availability & invoice details..." />
                    <button type="submit" class="btn btn-primary btn-sm">Send Reply</button>
                   </form>`}
            </div>
          `).join("") || `<div class="empty-state">No wholesale inquiries yet.</div>`}
        `;
      } else {
        // Customer Dashboard
        const sentInquiries = db.inquiries.filter(i => i.senderId === user.id || i.senderEmail === user.email);
        const favIds = db.favourites.filter(f => f.userId === user.id).map(f => f.businessId);
        const favBusinesses = db.businesses.filter(b => favIds.includes(b.id));
  
        container.innerHTML = `
          <div class="dash-header">
            <div>
              <h2>Welcome, ${Store.escapeHTML(user.fullName)}</h2>
              <p style="color:var(--text-muted);">Customer Account • Location: ${Store.escapeHTML(user.location)}</p>
            </div>
            <button class="btn btn-primary" onclick="App.navigate('marketplace')">Browse Marketplace</button>
          </div>
  
          <h3 style="margin-bottom:12px;">Saved Favourite Businesses (${favBusinesses.length})</h3>
          <div class="cards-grid cols-3" style="margin-bottom:28px;">
            ${favBusinesses.map(renderBusinessCard).join("") || `<div class="empty-state" style="grid-column:1/-1;">You haven't saved any businesses yet.</div>`}
          </div>
  
          <h3 style="margin-bottom:12px;">Your Product & Business Inquiries (${sentInquiries.length})</h3>
          ${sentInquiries.map(inq => `
            <div class="card" style="padding:16px;margin-bottom:12px;">
              <div style="display:flex;justify-content:space-between;">
                <strong>${Store.escapeHTML(inq.subject)}</strong>
                <span class="status-pill status-${inq.status.toLowerCase()}">${inq.status}</span>
              </div>
              <p style="margin:8px 0;color:var(--text-muted);">${Store.escapeHTML(inq.message)}</p>
              ${inq.reply ? `<div style="background:var(--green-light);padding:10px;border-radius:6px;"><strong>Seller Response:</strong> ${Store.escapeHTML(inq.reply)}</div>` : ""}
            </div>
          `).join("") || `<div class="empty-state">No inquiries submitted yet.</div>`}
        `;
      }
    }
  
    function switchDashTab(tab) {
      activeDashTab = tab;
      renderUserDashboard();
    }
  
    function openProductFormModal(productId = null) {
      const user = Store.getCurrentUser();
      const biz = Store.getBusinessByOwner(user.id);
      if (!biz) return;
  
      const db = Store.getDB();
      const existing = productId ? db.products.find(p => p.id === productId) : null;
  
      openModal(`
        <h2>${existing ? "Edit Product Listing" : "Add New Product"}</h2>
        <form id="productCrudForm">
          <div class="form-group">
            <label>Product / Service Name *</label>
            <input type="text" id="pName" class="form-control" required value="${existing ? Store.escapeHTML(existing.name) : ""}" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Category *</label>
              <select id="pCat" class="form-control">
                ${db.categories.map(c => `<option value="${Store.escapeHTML(c.name)}" ${existing && existing.category === c.name ? "selected" : ""}>${Store.escapeHTML(c.name)}</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label>Price in KES *</label>
              <input type="number" id="pPrice" class="form-control" required min="1" value="${existing ? existing.price : ""}" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Availability</label>
              <select id="pAvail" class="form-control">
                <option value="In Stock" ${existing && existing.availability === "In Stock" ? "selected" : ""}>In Stock</option>
                <option value="Out of Stock" ${existing && existing.availability === "Out of Stock" ? "selected" : ""}>Out of Stock</option>
              </select>
            </div>
            <div class="form-group">
              <label>Upload Product Image (or paste URL below)</label>
              <input type="file" id="pImageFile" accept="image/*" class="form-control" />
            </div>
          </div>
          <div class="form-group">
            <label>Image URL</label>
            <input type="text" id="pImageUrl" class="form-control" value="${existing ? Store.escapeHTML(existing.image) : "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=600&q=80"}" />
          </div>
          <div class="form-group">
            <label>Product Description *</label>
            <textarea id="pDesc" class="form-control" rows="3" required>${existing ? Store.escapeHTML(existing.description) : ""}</textarea>
          </div>
          <button type="submit" class="btn btn-green" style="width:100%;">${existing ? "Update Listing" : "Publish to Marketplace"}</button>
        </form>
      `);
  
      let uploadedBase64 = null;
      document.getElementById("pImageFile").addEventListener("change", e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
          uploadedBase64 = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
  
      document.getElementById("productCrudForm").addEventListener("submit", e => {
        e.preventDefault();
        const payload = {
          businessId: biz.id,
          name: document.getElementById("pName").value.trim(),
          category: document.getElementById("pCat").value,
          price: Number(document.getElementById("pPrice").value),
          location: biz.location,
          availability: document.getElementById("pAvail").value,
          image: uploadedBase64 || document.getElementById("pImageUrl").value.trim(),
          description: document.getElementById("pDesc").value.trim()
        };
  
        if (existing) {
          Store.updateProduct(existing.id, payload);
          showToast("Product updated successfully.");
        } else {
          Store.addProduct(payload);
          showToast("New product published to marketplace!");
        }
        closeModal();
        renderUserDashboard();
      });
    }
  
    function handleDeleteProduct(productId) {
      Store.deleteProduct(productId);
      showToast("Product removed from marketplace.");
      renderUserDashboard();
    }
  
    function openAddWholesaleModal() {
      const user = Store.getCurrentUser();
      openModal(`
        <h2>Publish Wholesale Supply Offer</h2>
        <form id="wsOfferForm">
          <div class="form-group">
            <label>Wholesale Company / Supplier Name *</label>
            <input type="text" id="wsoCompany" class="form-control" required value="${Store.escapeHTML(user.fullName)} Wholesale" />
          </div>
          <div class="form-group">
            <label>Bulk Product Title *</label>
            <input type="text" id="wsoTitle" class="form-control" required placeholder="e.g. 50kg Rice Sacks (10-Bag Lot)" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Wholesale Price (KES) *</label>
              <input type="number" id="wsoPrice" class="form-control" required min="1" />
            </div>
            <div class="form-group">
              <label>Unit / Bundle Label *</label>
              <input type="text" id="wsoUnit" class="form-control" required placeholder="Per 10-Bag Lot" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Minimum Order Quantity (MOQ) *</label>
              <input type="text" id="wsoMoq" class="form-control" required placeholder="e.g. 2 Lots" />
            </div>
            <div class="form-group">
              <label>Supply Hub Location *</label>
              <input type="text" id="wsoLoc" class="form-control" required value="${Store.escapeHTML(user.location)}" />
            </div>
          </div>
          <div class="form-group">
            <label>Delivery Options *</label>
            <input type="text" id="wsoDelivery" class="form-control" required placeholder="Free delivery within Kakuma Town & Camp" />
          </div>
          <button type="submit" class="btn btn-green" style="width:100%;">Publish Offer</button>
        </form>
      `);
  
      document.getElementById("wsOfferForm").addEventListener("submit", e => {
        e.preventDefault();
        Store.addSupplierOffer({
          ownerId: user.id,
          supplierName: document.getElementById("wsoCompany").value,
          productTitle: document.getElementById("wsoTitle").value,
          category: "Food and Groceries",
          wholesalePrice: Number(document.getElementById("wsoPrice").value),
          unitLabel: document.getElementById("wsoUnit").value,
          moq: document.getElementById("wsoMoq").value,
          location: document.getElementById("wsoLoc").value,
          deliveryOptions: document.getElementById("wsoDelivery").value,
          phone: user.phone,
          email: user.email
        });
        closeModal();
        showToast("Wholesale offer published!");
        renderUserDashboard();
      });
    }
  
    function handleReplyInquiry(inquiryId, replyText) {
      Store.replyToInquiry(inquiryId, replyText);
      showToast("Reply sent to buyer!");
      renderUserDashboard();
    }
  
    function handlePartnershipDecision(partId, status) {
      Store.updatePartnershipStatus(partId, status);
      showToast(`Partnership request ${status.toLowerCase()}.`);
      renderUserDashboard();
    }
  
    // ==================== ADMIN DASHBOARD ====================
    function renderAdminDashboard() {
      const db = Store.getDB();
      const pendingCount = db.businesses.filter(b => !b.verified).length;
      const container = document.getElementById("adminContainer");
  
      container.innerHTML = `
        <div class="dash-header">
          <div>
            <h2>K-RBN Ecosystem Administration</h2>
            <p style="color:var(--text-muted);">Verify businesses, govern marketplace listings, and monitor inclusion metrics</p>
          </div>
          <button class="btn btn-outline btn-sm" onclick="App.resetDemoDatabase()">Reset Seed Data</button>
        </div>
  
        <div class="kpi-row">
          <div class="kpi-box"><div class="kpi-num">${db.users.length}</div><div class="kpi-label">Registered Users</div></div>
          <div class="kpi-box green"><div class="kpi-num">${db.businesses.length}</div><div class="kpi-label">Total Businesses</div></div>
          <div class="kpi-box orange"><div class="kpi-num">${pendingCount}</div><div class="kpi-label">Pending Verifications</div></div>
          <div class="kpi-box"><div class="kpi-num">${db.products.length}</div><div class="kpi-label">Listed Products</div></div>
          <div class="kpi-box"><div class="kpi-num">${db.reports.filter(r => r.status === "Open").length}</div><div class="kpi-label">Open Reports</div></div>
        </div>
  
        <div class="tab-bar">
          <button class="tab-btn ${activeAdminTab === "verifications" ? "active" : ""}" onclick="App.switchAdminTab('verifications')">Business Verifications</button>
          <button class="tab-btn ${activeAdminTab === "users" ? "active" : ""}" onclick="App.switchAdminTab('users')">Users (${db.users.length})</button>
          <button class="tab-btn ${activeAdminTab === "categories" ? "active" : ""}" onclick="App.switchAdminTab('categories')">Categories (${db.categories.length})</button>
          <button class="tab-btn ${activeAdminTab === "reports" ? "active" : ""}" onclick="App.switchAdminTab('reports')">Reported Listings (${db.reports.length})</button>
        </div>
  
        <div id="adminTabArea"></div>
      `;
  
      const area = document.getElementById("adminTabArea");
      if (activeAdminTab === "verifications") {
        area.innerHTML = `
          <div class="table-responsive">
            <table>
              <thead><tr><th>Enterprise</th><th>Sector</th><th>Location</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${db.businesses.map(b => `
                  <tr>
                    <td><strong>${Store.escapeHTML(b.name)}</strong><br><small>${Store.escapeHTML(b.email)}</small></td>
                    <td>${Store.escapeHTML(b.category)}</td>
                    <td>${Store.escapeHTML(b.location)}</td>
                    <td>${b.verified ? `<span class="verified-badge">✔ Verified</span>` : `<span class="unverified-badge">Unverified</span>`}</td>
                    <td>
                      ${b.verified
                        ? `<button class="btn btn-outline btn-sm" onclick="App.adminToggleVerify('${b.id}', false)">Revoke</button>`
                        : `<button class="btn btn-green btn-sm" onclick="App.adminToggleVerify('${b.id}', true)">Approve & Verify</button>`}
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `;
      } else if (activeAdminTab === "users") {
        area.innerHTML = `
          <div class="table-responsive">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Location</th><th>Joined</th></tr></thead>
              <tbody>
                ${db.users.map(u => `
                  <tr>
                    <td><strong>${Store.escapeHTML(u.fullName)}</strong></td>
                    <td>${Store.escapeHTML(u.email)}</td>
                    <td><span class="status-pill status-approved">${u.role.toUpperCase()}</span></td>
                    <td>${Store.escapeHTML(u.location)}</td>
                    <td>${new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `;
      } else if (activeAdminTab === "categories") {
        area.innerHTML = `
          <form onsubmit="event.preventDefault();App.adminAddCategory()" style="display:flex;gap:10px;max-width:480px;margin-bottom:18px;">
            <input type="text" id="newCatName" class="form-control" required placeholder="New sector name..." />
            <input type="text" id="newCatIcon" class="form-control" style="width:70px;" value="📦" />
            <button type="submit" class="btn btn-primary">Add</button>
          </form>
          <div class="table-responsive">
            <table>
              <thead><tr><th>Icon</th><th>Category Name</th><th>Action</th></tr></thead>
              <tbody>
                ${db.categories.map(c => `
                  <tr>
                    <td>${c.icon}</td>
                    <td><strong>${Store.escapeHTML(c.name)}</strong></td>
                    <td><button class="btn btn-danger btn-sm" onclick="App.adminDeleteCategory('${c.id}')">Remove</button></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `;
      } else if (activeAdminTab === "reports") {
        area.innerHTML = `
          <div class="table-responsive">
            <table>
              <thead><tr><th>Target</th><th>Reason</th><th>Reporter</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${db.reports.map(r => `
                  <tr>
                    <td><strong>${Store.escapeHTML(r.targetName)}</strong> (${r.targetType})</td>
                    <td>${Store.escapeHTML(r.reason)}</td>
                    <td>${Store.escapeHTML(r.reporterEmail)}</td>
                    <td><span class="status-pill ${r.status === "Open" ? "status-pending" : "status-resolved"}">${r.status}</span></td>
                    <td>
                      ${r.status === "Open"
                        ? `<button class="btn btn-green btn-sm" onclick="App.adminResolveReport('${r.id}')">Mark Resolved</button>`
                        : "Closed"}
                    </td>
                  </tr>
                `).join("") || `<tr><td colspan="5">No reports logged.</td></tr>`}
              </tbody>
            </table>
          </div>
        `;
      }
    }
  
    function switchAdminTab(tab) {
      activeAdminTab = tab;
      renderAdminDashboard();
    }
  
    function adminToggleVerify(bizId, state) {
      Store.toggleBusinessVerification(bizId, state);
      showToast(state ? "Business verified!" : "Business verification revoked.");
      renderAdminDashboard();
    }
  
    function adminAddCategory() {
      const name = document.getElementById("newCatName").value;
      const icon = document.getElementById("newCatIcon").value || "📦";
      Store.addCategory(name, icon);
      populateCategoryDropdowns();
      showToast("Category added.");
      renderAdminDashboard();
    }
  
    function adminDeleteCategory(catId) {
      Store.deleteCategory(catId);
      populateCategoryDropdowns();
      showToast("Category removed.");
      renderAdminDashboard();
    }
  
    function adminResolveReport(repId) {
      Store.resolveReport(repId);
      showToast("Report marked as resolved.");
      renderAdminDashboard();
    }
  
    return {
      init,
      navigate,
      openAuthModal,
      openPasswordReset,
      quickLogin,
      logout,
      closeModal,
      showToast,
      resetDemoDatabase,
      filterMarketplaceByCategory,
      goToMktPage,
      openProductModal,
      openBusinessModal,
      openInquiryModal,
      openWholesaleInquiryModal,
      openPartnershipModal,
      handleFavourite,
      openReportModal,
      switchDashTab,
      openProductFormModal,
      handleDeleteProduct,
      openAddWholesaleModal,
      handleReplyInquiry,
      handlePartnershipDecision,
      switchAdminTab,
      adminToggleVerify,
      adminAddCategory,
      adminDeleteCategory,
      adminResolveReport
    };
  })();
  
  document.addEventListener("DOMContentLoaded", App.init);