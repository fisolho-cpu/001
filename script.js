
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const authSection = document.getElementById("authSection");
const dashboard = document.getElementById("dashboard");
const message = document.getElementById("message");

// อ่านข้อมูลสมาชิก
function getUsers() {
    return JSON.parse(localStorage.getItem("kuUsers") || "[]");
}

// สลับหน้าสมัครสมาชิก
function showRegister() {
    registerForm.classList.remove("hidden");
    loginForm.classList.add("hidden");

    document.getElementById("formTitle").textContent = "สมัครสมาชิก";
    document.getElementById("registerTab").classList.add("active");
    document.getElementById("loginTab").classList.remove("active");

    message.textContent = "";
}

// สลับหน้าเข้าสู่ระบบ
function showLogin() {
    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");

    document.getElementById("formTitle").textContent = "เข้าสู่ระบบ";
    document.getElementById("loginTab").classList.add("active");
    document.getElementById("registerTab").classList.remove("active");

    message.textContent = "";
}

// สมัครสมาชิก
registerForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const studentId = document.getElementById("studentId").value.trim();
    const fullName = document.getElementById("fullName").value.trim();
    const role = document.getElementById("userRole").value;
    const password = document.getElementById("registerPassword").value;

    let users = getUsers();

    if (users.some(user => user.studentId === studentId)) {
        message.textContent = "รหัสประจำตัวนี้มีบัญชีแล้ว";
        message.style.color = "red";
        return;
    }

    users.push({
        studentId,
        fullName,
        role,
        password
    });

    localStorage.setItem("kuUsers", JSON.stringify(users));

    alert("สมัครสมาชิกสำเร็จ!");

    registerForm.reset();
    showLogin();

    document.getElementById("loginId").value = studentId;
});

// เข้าสู่ระบบ
loginForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const studentId = document.getElementById("loginId").value.trim();
    const password = document.getElementById("loginPassword").value;

    const users = getUsers();

    const user = users.find(u =>
        u.studentId === studentId &&
        u.password === password
    );

    if (!user) {
        message.textContent = "รหัสประจำตัวหรือรหัสผ่านไม่ถูกต้อง";
        message.style.color = "red";
        return;
    }

    localStorage.setItem("kuCurrentUser", JSON.stringify({
        studentId: user.studentId
    }));

    showDashboard(user);
});

// แสดง Dashboard
function showDashboard(user) {
    authSection.classList.add("hidden");
    dashboard.classList.remove("hidden");

    document.getElementById("userName").textContent = user.fullName;
    document.getElementById("userRole").textContent =
        "ประเภทบัญชี: " + user.role;

    const content = document.getElementById("dashboardContent");

    let menus = [];

    if (user.role === "ผู้ประสานงาน") {
        menus = [
            "สร้างคำขอจองผู้ตัดสิน",
            "ค้นหาผู้ตัดสิน",
            "ตรวจสอบสถานะการจอง",
            "ประวัติการจอง"
        ];
    }

    else if (user.role === "ผู้ตัดสิน") {
        menus = [
            "ข้อมูลส่วนตัว",
            "จัดการตารางเวลาว่าง",
            "ตรวจสอบคำขอปฏิบัติงาน",
            "ประวัติการปฏิบัติงาน"
        ];
    }

    else if (user.role === "ผู้ดูแลระบบ") {
        menus = [
            "จัดการสมาชิก",
            "จัดการข้อมูลผู้ตัดสิน",
            "จัดการคำขอจอง",
            "รายงานสรุปการจอง"
        ];
    }

    content.innerHTML = menus.map(item =>
        `<div class="dashboard-item">${item}</div>`
    ).join("");
}

// ออกจากระบบ
function logout() {
    localStorage.removeItem("kuCurrentUser");

    dashboard.classList.add("hidden");
    authSection.classList.remove("hidden");

    loginForm.reset();
    showLogin();
}

// จำสถานะเข้าสู่ระบบ
function restoreSession() {
    const session = JSON.parse(
        localStorage.getItem("kuCurrentUser") || "null"
    );

    if (!session) return;

    const user = getUsers().find(
        u => u.studentId === session.studentId
    );

    if (user) {
        showDashboard(user);
    } else {
        localStorage.removeItem("kuCurrentUser");
    }
}

restoreSession();
