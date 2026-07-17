import React, { useState, useEffect } from "react";

const API_URL = "http://localhost:9999";

function App() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workons, setWorkons] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDeps, setSelectedDeps] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/employees`)
      .then((res) => res.json())
      .then((data) => setEmployees(data));

    fetch(`${API_URL}/departments`)
      .then((res) => res.json())
      .then((data) => setDepartments(data));

    fetch(`${API_URL}/projects`)
      .then((res) => res.json())
      .then((data) => setProjects(data));

    fetch(`${API_URL}/workons`)
      .then((res) => res.json())
      .then((data) => setWorkons(data));
  }, []);

  const handleDelete = (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa nhân viên này không?")) {
      fetch(`${API_URL}/employees/${id}`, { method: "DELETE" })
        .then(() => {
          setEmployees(employees.filter((emp) => String(emp.id) !== String(id)));
        });
    }
  };

  const handleCheckDep = (depId) => {
    const idStr = String(depId);
    if (selectedDeps.includes(idStr)) {
      setSelectedDeps(selectedDeps.filter((id) => id !== idStr));
    } else {
      setSelectedDeps([...selectedDeps, idStr]);
    }
  };

  const sortedEmployees = [...employees].sort((a, b) => b.empSalary - a.empSalary);

  const displayEmployees = sortedEmployees.filter((emp) => {
    const lastName = emp.empName?.lastName || "";
    const firstName = emp.empName?.firstName || "";
    const fullName = (lastName + " " + firstName).toLowerCase();
    const matchSearch = fullName.includes(searchTerm.toLowerCase());
    const matchDep = selectedDeps.length === 0 || selectedDeps.includes(String(emp.depId));
    return matchSearch && matchDep;
  });

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>EMPLOYEE MANAGEMENT SYSTEM</h2>

      <div style={{ display: "flex", gap: "30px" }}>
        <div style={{ width: "200px" }}>
          <h4>Departments</h4>
          {departments.map((dep) => (
            <div key={dep.id} style={{ margin: "10px 0" }}>
              <label style={{ cursor: "pointer" }}>
                <input
                  type="checkbox"
                  style={{ marginRight: "8px" }}
                  checked={selectedDeps.includes(String(dep.id))}
                  onChange={() => handleCheckDep(dep.id)}
                />
                {dep.depName}
              </label>
            </div>
          ))}
        </div>

        <div style={{ flex: 1 }}>
          <input
            type="text"
            style={{ width: "100%", padding: "8px", marginBottom: "15px" }}
            placeholder="Tìm kiếm nhân viên theo họ tên..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <table border="1" cellPadding="8" cellSpacing="0" style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead style={{ backgroundColor: "#000", color: "#fff" }}>
              <tr>
                <th>ID</th>
                <th>Employee Name</th>
                <th>Gender</th>
                <th>Salary</th>
                <th>Department</th>
                <th>Project (total hours)</th>
                <th>Dependents</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {displayEmployees.map((emp) => {
                const dep = departments.find((d) => String(d.id) === String(emp.depId));
                const depName = dep ? dep.depName : "N/A";

                const empWorkons = workons.filter((w) => String(w.empId) === String(emp.id));
                const projectDisplay = empWorkons
                  .map((w) => {
                    const proj = projects.find((p) => String(p.id) === String(w.proId));
                    return proj ? `${proj.proName} (${w.workHours}h)` : `Unknown (${w.workHours}h)`;
                  })
                  .join(", ");

                return (
                  <tr key={emp.id}>
                    <td>{emp.id}</td>
                    <td style={{ fontWeight: "bold" }}>{`${emp.empName?.lastName || ""} ${emp.empName?.firstName || ""}`}</td>
                    <td>{emp.empGender}</td>
                    <td>{emp.empSalary.toLocaleString()} VND</td>
                    <td>{depName}</td>
                    <td>{projectDisplay || "-"}</td>
                    <td>{emp.dependents ? emp.dependents.length : 0} Người</td>
                    <td>
                      <div style={{ display: "flex", gap: "5px" }}>
                        <button
                          style={{ cursor: "pointer" }}
                          onClick={() => alert(`ID: ${emp.id}\nName: ${emp.empName?.lastName} ${emp.empName?.firstName}`)}
                        >
                          Detail
                        </button>
                        <button
                          style={{ cursor: "pointer", color: "red" }}
                          onClick={() => handleDelete(emp.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default App;