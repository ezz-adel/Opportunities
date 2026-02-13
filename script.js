import { db } from "./firebase.js";
import { collection, addDoc, getDocs, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// مصفوفة عشان نشيل فيها الداتا محلياً بدل ما ننادي Firebase كل شوية
let allOpportunities = [];
let allDocsWithIds = []; // لحفظ الـ IDs عشان نقدر نحذف

// دالة الإضافة
async function addOpportunity() {
    console.log("🔵 تم الضغط على Add");
    
    const country = document.getElementById("country").value.trim();
    const field = document.getElementById("field").value.trim();
    const name = document.getElementById("name").value.trim();
    const link = document.getElementById("link").value.trim();

    console.log({country, field, name, link});

    // التحقق من الحقول المطلوبة فقط (name و link)
    if(!name || !link) {
        alert("الرجاء ملء: Opportunity Name و Opportunity Link");
        return;
    }

    if(!link.startsWith("http")) {
        alert("الرجاء إدخال رابط صحيح يبدأ بـ http أو https");
        return;
    }

    const addBtn = document.getElementById("addBtn");
    addBtn.disabled = true;
    addBtn.textContent = "جاري الإضافة...";

    try {
        console.log("📤 جاري إرسال البيانات للـ Firebase...");
        
        const docRef = await addDoc(collection(db, "opportunities"), { 
            country: country || "Not specified",
            field: field || "Not specified",
            name, 
            link,
            createdAt: new Date()
        });

        console.log("✅ تمت الإضافة برقم: " + docRef.id);

        // تفريغ الخانات بعد الإضافة
        document.querySelectorAll(".form input").forEach(input => input.value = "");
        document.getElementById("field").value = "";
        alert("تمت الإضافة بنجاح! ✓");
        
        addBtn.disabled = false;
        addBtn.textContent = "Add";
        
        console.log("🔄 جاري تحديث البيانات...");
        loadData(); // تحديث الداتا بعد الإضافة
    } catch (e) {
        console.error("❌ خطأ: ", e);
        console.log("رسالة الخطأ:", e.message);
        console.log("الكود:", e.code);
        
        alert("خطأ: " + e.message + "\n\nتحقق من console للمزيد (F12)");
        
        addBtn.disabled = false;
        addBtn.textContent = "Add";
    }
}

// 2. دالة عرض الداتا (Render)
function renderData(data) {
    const grid = document.getElementById("grid");
    
    if(data.length === 0) {
        grid.innerHTML = "<p style='text-align: center; color: #999; grid-column: 1/-1;'>لا توجد فرص متاحة حالياً</p>";
        return;
    }

    grid.innerHTML = "";
    data.forEach((op, index) => {
        // ابحث عن الـ ID من allDocsWithIds
        const docId = allDocsWithIds.find(d => d.data.name === op.name && d.data.link === op.link)?.id || "";
        
        grid.innerHTML += `
            <div class="card">
                <h3>${op.name}</h3>
                <p>🌍 <b>Country:</b> ${op.country}</p>
                <p>💼 <b>Field:</b> ${op.field}</p>
                <a href="${op.link}" target="_blank" class="btn-open">Apply Now</a>
                <button class="delete-btn" onclick="deleteOpportunity('${docId}')">🗑️ Delete</button>
            </div>
        `;
    });
}

// 3. سحب الداتا من Firebase (مرة واحدة بس أو عند التحديث)
async function loadData() {
    try {
        const querySnapshot = await getDocs(collection(db, "opportunities"));
        allOpportunities = []; // تصفير المصفوفة
        allDocsWithIds = []; // تصفير الـ IDs
        
        querySnapshot.forEach(doc => {
            allOpportunities.push(doc.data());
            allDocsWithIds.push({id: doc.id, data: doc.data()});
        });
        renderData(allOpportunities);
        console.log("تم تحميل " + allOpportunities.length + " فرصة");
    } catch (e) {
        console.error("خطأ في تحميل البيانات: ", e);
        alert("خطأ في الاتصال بـ Firebase: " + e.message);
    }
}

// دالة حذف الفرصة
async function deleteOpportunity(docId) {
    if(!docId) {
        alert("خطأ: لا يمكن حذف هذا العنصر");
        return;
    }

    if(!confirm("هل أنت متأكد من حذف هذه الفرصة؟")) {
        return;
    }

    try {
        console.log("🗑️ جاري حذف الفرصة: " + docId);
        await deleteDoc(doc(db, "opportunities", docId));
        console.log("✅ تم الحذف بنجاح");
        alert("تم حذف الفرصة! ✓");
        loadData(); // تحديث البيانات بعد الحذف
    } catch (e) {
        console.error("❌ خطأ في الحذف: ", e);
        alert("خطأ: " + e.message);
    }
}

// اجعل الدالة accessible من الـ HTML
window.deleteOpportunity = deleteOpportunity;

// 4. السيرش الذكي (Offline Filter) - بـ Dropdown
document.getElementById("searchInput").addEventListener("change", (e) => {
    const selectedField = e.target.value;
    
    if(selectedField === "") {
        // عرض جميع الفرص
        renderData(allOpportunities);
    } else {
        // فلترة حسب المجال المختار
        const filtered = allOpportunities.filter(op => 
            op.field === selectedField
        );
        renderData(filtered);
    }
});

// ربط الزر بالدالة
document.getElementById("addBtn").addEventListener("click", addOpportunity);

// تشغيل الدالة أول ما الصفحة تفتح
loadData();