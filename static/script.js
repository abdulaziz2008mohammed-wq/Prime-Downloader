// متغيرات عالمية لتخزين البيانات المستلمة من السيرفر
let allFormats = [];
let currentMode = 'video'; // الوضع الافتراضي هو فيديو

/**
 * الوظيفة الأساسية: تحليل الرابط وجلب البيانات
 */
async function processUrl() {
    const urlInput = document.getElementById('videoUrl').value;
    const resultCard = document.getElementById('resultCard');
    const analyzeBtn = document.querySelector('.search-wrapper button');

    if (!urlInput) {
        alert("يا رئيس، يرجى وضع رابط أولاً!");
        return;
    }

    // إظهار حالة التحميل على الزر
    analyzeBtn.innerText = "WAIT...";
    analyzeBtn.disabled = true;
    resultCard.style.display = 'none';

    try {
        const response = await fetch('/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: urlInput })
        });

        const data = await response.json();

        if (data.error) throw new Error(data.error);

        // تخزين التنسيقات المتاحة وتحديث الواجهة
        allFormats = data.formats;
        document.getElementById('videoTitle').innerText = data.title;
        document.getElementById('thumbImg').src = data.thumbnail;

        // تحديث القائمة المنسدلة بناءً على الوضع الحالي (فيديو/صوت)
        updateQualityOptions();

        // إظهار كارت النتائج بحركة انسيابية
        resultCard.style.display = 'flex';
        
    } catch (error) {
        alert("عذراً، حدث خطأ: " + error.message);
    } finally {
        analyzeBtn.innerText = "ANALYZE";
        analyzeBtn.disabled = false;
    }
}

/**
 * وظيفة التبديل بين وضع الفيديو ووضع الصوت
 */
function setMode(mode) {
    currentMode = mode;
    
    // تحديث شكل الأزرار (Active State)
    document.getElementById('vBtn').classList.toggle('active', mode === 'video');
    document.getElementById('aBtn').classList.toggle('active', mode === 'audio');
    
    // إعادة تحديث خيارات الجودة بناءً على النوع المختار
    updateQualityOptions();
}

/**
 * وظيفة فلترة الجودات وتعبئة القائمة المنسدلة (Select Menu)
 */
function updateQualityOptions() {
    const select = document.getElementById('qualitySelect');
    select.innerHTML = ''; // تفريغ القائمة

    let filtered = [];

    if (currentMode === 'video') {
        // فلترة العناصر التي تحتوي على فيديو (vcodec ليس none)
        filtered = allFormats.filter(f => f.vcodec !== 'none');
    } else {
        // فلترة العناصر التي هي صوت فقط (vcodec هو none)
        filtered = allFormats.filter(f => f.vcodec === 'none' || f.ext === 'm4a' || f.ext === 'mp3');
    }

    // إذا لم نجد جودات للنوع المختار
    if (filtered.length === 0) {
        const option = document.createElement('option');
        option.text = "لا توجد جودات متاحة لهذا النوع";
        select.appendChild(option);
        return;
    }

    // إضافة الخيارات للقائمة
    filtered.forEach(f => {
        const option = document.createElement('option');
        option.value = f.url;
        
        // تنسيق النص الذي يظهر للمستخدم (الجودة + الصيغة)
        const label = currentMode === 'video' 
            ? `${f.resolution} (${f.ext.toUpperCase()})` 
            : `High Quality Audio (${f.ext.toUpperCase()})`;
            
        option.text = label;
        select.appendChild(option);
    });

    // ربط زر التحميل النهائي بالرابط المختار
    document.getElementById('startDownload').onclick = () => {
        const downloadUrl = select.value;
        if (downloadUrl) {
            window.open(downloadUrl, '_blank');
        }
    };
}

// إضافة ميزة الضغط على Enter في حقل الإدخال لتشغيل التحليل
document.getElementById('videoUrl').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        processUrl();
    }
});