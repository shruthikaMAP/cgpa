let subjectCount = 0;
const subjectsContainer = document.getElementById("subjects");

window.onload = () => {
  const saved = localStorage.getItem("cgpaSubjects");
  if (saved) {
    const data = JSON.parse(saved);
    data.forEach(sub => addSubject(sub.credits, sub.grade));
  } else {
    addSubject(); // default one subject
  }
};

function addSubject(credits = '', grade = '') {
  subjectCount++;
  const div = document.createElement("div");
  div.className = "subject";
  div.id = `subject-${subjectCount}`;
  div.innerHTML = `
    <label>Subject ${subjectCount}</label>
    <input type="number" id="credits-${subjectCount}" placeholder="Credits" value="${credits}" min="1" max="10" required>
    <select id="grade-${subjectCount}">
      <option value="10" ${grade == 10 ? 'selected' : ''}>O</option>
      <option value="9" ${grade == 9 ? 'selected' : ''}>A+</option>
      <option value="8" ${grade == 8 ? 'selected' : ''}>A</option>
      <option value="7" ${grade == 7 ? 'selected' : ''}>B+</option>
      <option value="6" ${grade == 6 ? 'selected' : ''}>B</option>
      <option value="5" ${grade == 5 ? 'selected' : ''}>C</option>
      <option value="0" ${grade == 0 ? 'selected' : ''}>RA</option>
    </select>
    <button onclick="removeSubject('subject-${subjectCount}')">❌</button>
  `;
  subjectsContainer.appendChild(div);
  saveToLocalStorage();
}

function removeSubject(id) {
  const el = document.getElementById(id);
  if (el) {
    subjectsContainer.removeChild(el);
    saveToLocalStorage();
  }
}

function calculateCGPA() {
  let totalCredits = 0, totalPoints = 0;
  const data = [];

  for (let i = 1; i <= subjectCount; i++) {
    const creditEl = document.getElementById(`credits-${i}`);
    const gradeEl = document.getElementById(`grade-${i}`);
    if (creditEl && gradeEl) {
      const credits = parseFloat(creditEl.value);
      const grade = parseFloat(gradeEl.value);
      if (!isNaN(credits) && !isNaN(grade)) {
        totalCredits += credits;
        totalPoints += credits * grade;
        data.push({ credits, grade });
      }
    }
  }

  if (totalCredits === 0) {
    document.getElementById("cgpaResult").innerText = "⚠️ Enter valid data";
    return;
  }

  const cgpa = (totalPoints / totalCredits).toFixed(2);
  const percentage = (cgpa * 9.5).toFixed(2);

  document.getElementById("cgpaResult").innerText = `🎯 CGPA: ${cgpa}`;
  document.getElementById("percentageResult").innerText = `📈 Equivalent Percentage: ${percentage}%`;

  saveToLocalStorage();
}

function resetForm() {
  subjectsContainer.innerHTML = "";
  document.getElementById("cgpaResult").innerText = "";
  document.getElementById("percentageResult").innerText = "";
  localStorage.removeItem("cgpaSubjects");
  subjectCount = 0;
  addSubject();
}

function saveToLocalStorage() {
  const data = [];
  for (let i = 1; i <= subjectCount; i++) {
    const creditEl = document.getElementById(`credits-${i}`);
    const gradeEl = document.getElementById(`grade-${i}`);
    if (creditEl && gradeEl) {
      const credits = parseFloat(creditEl.value);
      const grade = parseFloat(gradeEl.value);
      if (!isNaN(credits)) {
        data.push({ credits, grade });
      }
    }
  }
  localStorage.setItem("cgpaSubjects", JSON.stringify(data));
}

function downloadPDF() {
  calculateCGPA();
  const cgpaText = document.getElementById("cgpaResult").innerText;
  const percentageText = document.getElementById("percentageResult").innerText;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text("CGPA Calculation Result", 20, 20);
  doc.setFontSize(12);
  doc.text(cgpaText, 20, 40);
  doc.text(percentageText, 20, 50);
  doc.save("cgpa_result.pdf");
}
