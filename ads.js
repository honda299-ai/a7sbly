// إعدادات الإعلانات
async function checkPlanAndShowAds(uid) {
    try {
        if (typeof db === 'undefined') {
            console.warn("Firestore 'db' is not defined yet.");
            return;
        }
        const userRef = db.collection("users").doc(uid);
        const doc = await userRef.get();

        if (doc.exists) {
            const userData = doc.data();
            // لو الحساب مجاني أو مفيش خطة متسجلة
            if (userData.plan === 'free' || !userData.plan) {
                showAd();
            } else {
                // الحساب مدفوع، نخفي الإعلان
                const adContainer = document.getElementById('ad-container');
                if (adContainer) adContainer.style.display = 'none';
            }
        }
    } catch (error) {
        console.error("خطأ في جلب بيانات المستخدم للإعلانات:", error);
    }
}

function showAd() {
    const adContainer = document.getElementById('ad-container');
    if (!adContainer) return;
    
    adContainer.style.display = 'block';
    adContainer.innerHTML = `
        <ins class="adsbygoogle"
             style="display:block"
             data-ad-client="ca-pub-7877107761301154" 
             data-ad-slot="رقم_الوحدة_الإعلانية_هنا"
             data-ad-format="auto"
             data-full-width-responsive="true"></ins>
    `;

    try {
        (adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
        console.error("خطأ في تشغيل الإعلان:", e);
    }
}
