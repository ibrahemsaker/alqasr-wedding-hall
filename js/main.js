// عدّل رقم واتساب وعنوان القاعة من هنا
const HALL_WHATSAPP = "201009361043"; // مثال: 20 ثم رقم الموبايل بدون الصفر الأول
const $ = (s, root=document) => root.querySelector(s);

document.addEventListener("DOMContentLoaded", () => {
  const year = $("#year"); if (year) year.textContent = new Date().getFullYear();

  const navLinks = [...document.querySelectorAll("#mainNav .nav-link[href^='#']")];
  const navSections = navLinks
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  const setActiveNav = activeSection => {
    navLinks.forEach(link => {
      const active = link.getAttribute("href") === `#${activeSection.id}`;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  const updateActiveNav = () => {
    if (!navSections.length) return;
    const activationPoint = window.scrollY + ($(".site-nav")?.offsetHeight || 0) + 24;
    let activeSection = navSections[0];
    for (const section of navSections) {
      if (section.getBoundingClientRect().top + window.scrollY > activationPoint) break;
      activeSection = section;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      activeSection = navSections[navSections.length - 1];
    }
    setActiveNav(activeSection);
  };
  navLinks.forEach(link => link.addEventListener("click", () => {
    const target = document.querySelector(link.getAttribute("href"));
    if (target) setActiveNav(target);
    const nav = $("#mainNav");
    if (nav?.classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(nav).hide();
  }));
  window.addEventListener("scroll", updateActiveNav, { passive: true });
  window.addEventListener("resize", updateActiveNav);
  updateActiveNav();

  // Scroll reveal
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
    });
  }, { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

  // Gentle 3D tilt on pointer devices
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    document.querySelectorAll(".tilt-card").forEach(card => {
      card.addEventListener("mousemove", e => {
        const r=card.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
        card.style.transform=`perspective(900px) rotateY(${x*5}deg) rotateX(${-y*5}deg) translateY(-3px)`;
      });
      card.addEventListener("mouseleave",()=>card.style.transform="");
    });
  }

  // Gallery lightbox
  document.querySelectorAll(".gallery-item").forEach(item => item.addEventListener("click",()=>{
    const image=$("#modalImage"); if(!image) return;
    image.src=item.dataset.img;
    bootstrap.Modal.getOrCreateInstance($("#imageModal")).show();
  }));

  const wa = $("#floatingWhatsapp");
  if (wa) wa.href = `https://wa.me/${HALL_WHATSAPP}?text=${encodeURIComponent("مرحباً، أريد الاستفسار عن الحجز في قاعة القصر.")}`;

  // Booking form -> WhatsApp message
  const form=$("#bookingForm");
  if(form){
    const date=$("#eventDate"); if(date) date.min=new Date().toISOString().split("T")[0];
    form.addEventListener("submit",e=>{
      e.preventDefault();
      if(!form.checkValidity()){form.classList.add("was-validated");form.reportValidity();return;}
      const value=id=>($(id)?.value||"غير محدد").trim();
      const msg=[
        "مرحباً بكم في القصر 👑",
        "يسعدنا تواصلكم معنا بخصوص طلب الحجز.",
        "",
        "📋 *بيانات العميل*",
        `الاسم: ${value("#fullName")}`,
        `رقم الهاتف: ${value("#phone")}`,
        `العنوان: ${value("#address")}`,
        "",
        "🎉 *تفاصيل المناسبة*",
        `نوع المناسبة: ${value("#eventType")}`,
        `التاريخ المقترح: ${value("#eventDate")}`,
        `عدد المدعوين: ${value("#guests")}`,
        `الباقة: ${value("#package")}`,
        `تفاصيل إضافية: ${value("#notes")}`,
        "",
        "شكراً لكم،",
        "إدارة قاعة القصر"
      ].join("\n");
      window.open(`https://wa.me/${HALL_WHATSAPP}?text=${encodeURIComponent(msg)}`,"_blank","noopener");
    });
  }
});