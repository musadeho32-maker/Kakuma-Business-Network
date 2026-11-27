/**
 * Custom HTML5 Canvas Analytics Renderer
 * Draws crisp, zero-dependency visualizations for the Economic Inclusion Impact Dashboard.
 */
const ImpactCharts = (() => {
    function drawCommunityDonut(canvasId, businesses) {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
  
      let refugeeCount = 0;
      let hostCount = 0;
      let undisclosedCount = 0;
  
      businesses.forEach(b => {
        if (b.communityTag === "Refugee-Owned") refugeeCount++;
        else if (b.communityTag === "Host-Community") hostCount++;
        else undisclosedCount++;
      });
  
      const segments = [
        { label: "Refugee-Owned", value: refugeeCount, color: "#16A34A" },
        { label: "Host-Community", value: hostCount, color: "#0F2C59" },
        { label: "Voluntarily Undisclosed", value: undisclosedCount, color: "#EA580C" }
      ];
  
      const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
      const cx = 135;
      const cy = h / 2;
      const radius = 85;
      const innerRadius = 50;
  
      let startAngle = -Math.PI / 2;
  
      segments.forEach(seg => {
        const sliceAngle = (seg.value / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, startAngle, startAngle + sliceAngle);
        ctx.arc(cx, cy, innerRadius, startAngle + sliceAngle, startAngle, true);
        ctx.closePath();
        ctx.fillStyle = seg.color;
        ctx.fill();
        startAngle += sliceAngle;
      });
  
      // Center Total Label
      ctx.fillStyle = "#0F172A";
      ctx.font = "bold 22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(businesses.length.toString(), cx, cy - 8);
  
      ctx.fillStyle = "#64748B";
      ctx.font = "12px sans-serif";
      ctx.fillText("Enterprises", cx, cy + 12);
  
      // Legend
      let legendY = 65;
      ctx.textAlign = "left";
      segments.forEach(seg => {
        ctx.fillStyle = seg.color;
        ctx.fillRect(255, legendY - 7, 14, 14);
  
        ctx.fillStyle = "#0F172A";
        ctx.font = "bold 13px sans-serif";
        const pct = Math.round((seg.value / total) * 100);
        ctx.fillText(`${seg.label} (${seg.value} • ${pct}%)`, 278, legendY);
        legendY += 42;
      });
    }
  
    function drawCategoryBars(canvasId, products) {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
  
      const counts = {};
      products.forEach(p => {
        counts[p.category] = (counts[p.category] || 0) + 1;
      });
  
      const entries = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);
  
      if (entries.length === 0) {
        ctx.fillStyle = "#64748B";
        ctx.font = "14px sans-serif";
        ctx.fillText("No product data available yet.", 20, 40);
        return;
      }
  
      const maxVal = Math.max(...entries.map(e => e[1]), 1);
      const barHeight = 24;
      const gap = 16;
      const labelWidth = 175;
      const maxBarWidth = w - labelWidth - 55;
  
      entries.forEach(([catName, count], idx) => {
        const y = 20 + idx * (barHeight + gap);
        const shortName = catName.length > 22 ? catName.slice(0, 20) + "…" : catName;
  
        // Label
        ctx.fillStyle = "#334155";
        ctx.font = "600 12px sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(shortName, 10, y + barHeight / 2);
  
        // Bar Track
        ctx.fillStyle = "#F1F5F9";
        ctx.fillRect(labelWidth, y, maxBarWidth, barHeight);
  
        // Filled Bar
        const fillW = (count / maxVal) * maxBarWidth;
        ctx.fillStyle = idx % 2 === 0 ? "#1E40AF" : "#16A34A";
        ctx.fillRect(labelWidth, y, fillW, barHeight);
  
        // Count Value
        ctx.fillStyle = "#0F172A";
        ctx.font = "bold 12px sans-serif";
        ctx.fillText(count.toString(), labelWidth + fillW + 8, y + barHeight / 2);
      });
    }
  
    return {
      drawCommunityDonut,
      drawCategoryBars
    };
  })();