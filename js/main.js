// الخطوة 2: الكبسلة وحماية البيانات 
class Student {
    // تعريف الحقول المخفية 
    #grade1;
    #grade2;
    #grade3;
    #attendance;

    constructor(name, grade1, grade2, grade3, attendance) {
        this.name = name;
        this.grade1 = grade1;
        this.grade2 = grade2;
        this.grade3 = grade3;
        this.attendance = attendance;
    }

    // التحقق من صحة الاسم
    set name(value) {
        if (!value || value.trim() === "") {
            throw new Error("يرجى إدخال اسم الطالب، لا يمكن ترك الحقل فارغاً.");
        }
        this._name = value.trim();
    }

    get name() {
        return this._name;
    }

    // دالة مساعدة للتحقق من أي قيمة رقمية بين 0 و 100
    #validateScore(value, fieldName) {
        if (value === "" || value === null || isNaN(value)) {
            throw new Error(`حقل (${fieldName}) فارغ أو غير صالح. يرجى إدخال رقم.`);
        }
        const num = Number(value);
        if (num < 0 || num > 100) {
            throw new Error(`خطأ في (${fieldName}): يجب أن تكون القيمة بين 0 و 100.`);
        }
        return num;
    }

    // Setters & Getters للدرجات ونسبة الحضور
    set grade1(value) {
        this.#grade1 = this.#validateScore(value, "درجة المادة الأولى");
    }
    get grade1() { return this.#grade1; }

    set grade2(value) {
        this.#grade2 = this.#validateScore(value, "درجة المادة الثانية");
    }
    get grade2() { return this.#grade2; }

    set grade3(value) {
        this.#grade3 = this.#validateScore(value, "درجة المادة الثالثة");
    }
    get grade3() { return this.#grade3; }

    set attendance(value) {
        this.#attendance = this.#validateScore(value, "نسبة الحضور");
    }
    get attendance() { return this.#attendance; }

    // دالة لحساب متوسط درجات الطالب
    getAverage() {
        return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
    }
}

// الخطوة 3: التفاعل مع الشاشة واصطياد الأخطاء

// سلة حفظ الطلاب
const studentsList = [];

// الإمساك بعناصر الشاشة باستخدام getElementById
const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");

const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsListBox");
const mercyReportBox = document.getElementById("mercyReportBox");

// دالة لتحديث قائمة الطلاب المعروضة على الشاشة
function renderStudentsList() {
    studentsListBox.innerHTML = "";

    studentsList.forEach((student, index) => {
        const avg = student.getAverage().toFixed(2);
        studentsListBox.innerHTML += `
            <div class="list-group-item student-item d-flex justify-content-between align-items-center">
                <div>
                    <span class="fw-bold text-primary">${index + 1}. ${student.name}</span>
                    <small class="d-block text-muted">الحضور: ${student.attendance}%</small>
                </div>
                <span class="badge bg-secondary rounded-pill fs-6">المتوسط: ${avg}</span>
            </div>
        `;
    });
}

// عند الضغط على زر "إضافة طالب"
addStudentBtn.onclick = function () {
    // إخفاء صندوق الخطأ وتفريغه في بداية كل محاولة
    errorBox.classList.add("d-none");
    errorBox.textContent = "";

    try {
        // محاولة إنشاء كائن جديد (سيقوم الكلاس بالتحقق ورمي الخطأ إن وجد)
        const newStudent = new Student(
            nameInput.value,
            grade1Input.value,
            grade2Input.value,
            grade3Input.value,
            attendanceInput.value
        );

        // إضافة الطالب للمصفوفة
        studentsList.push(newStudent);

        renderStudentsList();

        // تفريغ حقول الإدخال
        nameInput.value = "";
        grade1Input.value = "";
        grade2Input.value = "";
        grade3Input.value = "";
        attendanceInput.value = "";
        nameInput.focus();

    } catch (error) {
        // التقاط الخطأ وعرضه داخل صندوق رسائل الخطأ باللون الأحمر
        errorBox.textContent = error.message;
        errorBox.classList.remove("d-none");
    }
};

// الخطوة 4: لجنة الرأفة 
mercyBtn.onclick = function () {
    // 1. Filter: استخراج الطلاب الذين يقع متوسط درجاتهم بين 40 و 49
    const strugglingStudents = studentsList.filter(student => {
        const avg = student.getAverage();
        return avg >= 40 && avg <= 49;
    });

    // التحقق من وجود طلاب متعثرين لمنع القسمة على صفر
    if (strugglingStudents.length === 0) {
        mercyReportBox.innerHTML = `
            <div class="alert alert-info mb-0 text-center">
                لا يوجد طلاب متعثرون (متوسط درجاتهم بين 40 و 49) يستحقون درجات الرأفة حالياً.
            </div>
        `;
        return;
    }

    // 2. Map: إضافة 5 درجات رأفة لمتوسط كل طالب تم استخراجه
    const boostedStudents = strugglingStudents.map(student => {
        return {
            name: student.name,
            oldAverage: student.getAverage(),
            newAverage: student.getAverage() + 5
        };
    });

    // 3. Reduce: جمع المتوسطات الجديدة ثم القسمة على عددهم لحساب المتوسط العام بعد الرأفة
    const totalNewAverages = boostedStudents.reduce((sum, item) => sum + item.newAverage, 0);
    const overallAverageAfterMercy = (totalNewAverages / boostedStudents.length).toFixed(2);

    // تجهيز قائمة أسماء الطلاب المتعثرين
    const namesListHTML = boostedStudents
        .map(s => `<li><strong>${s.name}</strong> (من ${s.oldAverage.toFixed(1)} إلى <span class="text-success fw-bold">${s.newAverage.toFixed(1)}</span>)</li>`)
        .join("");

    // 4. الطباعة على الشاشة باستخدام قوالب النصوص ${}
    mercyReportBox.innerHTML = `
        <div class="p-2">
            <p class="mb-2"><strong>عدد الطلاب المستفيدين من الرأفة:</strong> <span class="badge bg-success fs-6">${boostedStudents.length}</span></p>
            <p class="mb-1"><strong>أسماء الطلاب وتفاصيل التعديل:</strong></p>
            <ul class="mb-3">
                ${namesListHTML}
            </ul>
            <div class="alert alert-success mb-0 fw-bold text-center">
                المتوسط العام لدرجاتهم بعد الرأفة: ${overallAverageAfterMercy}
            </div>
        </div>
    `;
};