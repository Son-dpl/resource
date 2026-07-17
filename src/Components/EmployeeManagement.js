import { useEffect, useState } from "react";
import axios from "axios";
import 'bootstrap/dist/css/bootstrap.min.css';

function EmployeeListPage() {
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [projects, setProjects] = useState([]);
    const [workons, setWorkons] = useState([]);

    const [search, setSearch] = useState("");
    const [selectedDepartments, setSelectedDepartments] = useState([]);

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [salary, setSalary] = useState("");
    const [gender, setGender] = useState("Male");
    const [birthdate, setBirthdate] = useState("");
    const [depId, setDepId] = useState("");

    useEffect(() => {
        axios.get("http://localhost:9999/employees")
            .then((res) => setEmployees(res.data))
            .catch((err) => console.log(err));

        axios.get("http://localhost:9999/departments")
            .then((res) => setDepartments(res.data))
            .catch((err) => console.log(err));

        axios.get("http://localhost:9999/projects")
            .then((res) => setProjects(res.data))
            .catch((err) => console.log(err));

        axios.get("http://localhost:9999/workons")
            .then((res) => setWorkons(res.data))
            .catch((err) => console.log(err));
    }, []);

    useEffect(() => {
        if (departments.length > 0 && !depId) {
            setDepId(departments[0].id);
        }
    }, [departments, depId]);

    const handleDepartmentChange = (id) => {
        if (selectedDepartments.includes(id)) {
            setSelectedDepartments(
                selectedDepartments.filter((item) => item !== id)
            );
        } else {
            setSelectedDepartments([...selectedDepartments, id]);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const newEmployee = {
            empName: {
                firstName: firstName,
                lastName: lastName
            },
            empSalary: Number(salary),
            empGender: gender,
            empBirthdate: birthdate,
            depId: Number(depId),
            supervisorId: null,
            dependents: []
        };

        axios.post("http://localhost:9999/employees", newEmployee)
            .then(() => {
                axios.get("http://localhost:9999/employees")
                    .then((res) => setEmployees(res.data));

                setFirstName("");
                setLastName("");
                setSalary("");
                setGender("Male");
                setBirthdate("");
                if (departments.length > 0) {
                    setDepId(departments[0].id);
                }
                setShowCreateForm(false);
            })
            .catch((err) => console.log(err));
    };

    const handleDelete = (id) => {
        if (window.confirm("Are you sure you want to delete this employee?")) {
            axios.delete(`http://localhost:9999/employees/${id}`)
                .then(() => {
                    axios.get("http://localhost:9999/employees")
                        .then((res) => setEmployees(res.data));
                })
                .catch((err) => console.log(err));
        }
    };

    let employeeList = employees.map((emp) => {
        const department = departments.find(
            (d) => String(d.id) === String(emp.depId)
        );

        const empWorkons = workons.filter(w => String(w.empId) === String(emp.id));
        const totalHours = empWorkons.reduce((sum, w) => sum + Number(w.workHours || 0), 0);

        const projectDetails = empWorkons.map(w => {
            const proj = projects.find(p => String(p.id) === String(w.proId));
            const projName = proj ? proj.proName : "Unknown";
            return `${projName}(${w.workHours})`;
        });

        const projectDisplay = projectDetails.length > 0
            ? `${projectDetails.join(", ")} - Total: ${totalHours}`
            : "-";

        return {
            ...emp,
            fullName: emp.empName ? `${emp.empName.firstName} ${emp.empName.lastName}` : "",
            departmentName: department ? department.depName : "Unknown",
            dependentCount: emp.dependents ? emp.dependents.length : 0,
            projectDisplay: projectDisplay,
        };
    });

    employeeList.sort((a, b) => {
        return Number(b.empSalary || 0) - Number(a.empSalary || 0);
    });

    if (search.trim() !== "") {
        const searchLower = search.toLowerCase();
        employeeList = employeeList.filter((emp) => {
            const first = emp.empName ? emp.empName.firstName.toLowerCase() : "";
            const last = emp.empName ? emp.empName.lastName.toLowerCase() : "";
            return first.includes(searchLower) || last.includes(searchLower);
        });
    }

    if (selectedDepartments.length > 0) {
        employeeList = employeeList.filter((emp) =>
            selectedDepartments.includes(String(emp.depId))
        );
    }

    if (showCreateForm) {
        return (
            <div className="container my-4" style={{ maxWidth: "600px" }}>
                <div className="card shadow">
                    <div className="card-header text-center">
                        <h3 className="mb-0">Create New Employee</h3>
                    </div>
                    <div className="card-body p-4">
                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label className="form-label fw-bold">First Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    placeholder="Enter first name"
                                    required
                                />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-bold">Last Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    placeholder="Enter last name"
                                    required
                                />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-bold">Salary (VND)</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    value={salary}
                                    onChange={(e) => setSalary(e.target.value)}
                                    placeholder="Enter salary"
                                    required
                                />
                            </div>
                            <div className="mb-3">
                                <label className="form-label d-block fw-bold">Gender</label>
                                <div className="form-check form-check-inline">
                                    <input
                                        type="radio"
                                        className="form-check-input"
                                        name="gender"
                                        value="Male"
                                        id="genderMale"
                                        checked={gender === "Male"}
                                        onChange={() => setGender("Male")}
                                    />
                                    <label className="form-check-label" htmlFor="genderMale">Male</label>
                                </div>
                                <div className="form-check form-check-inline">
                                    <input
                                        type="radio"
                                        className="form-check-input"
                                        name="gender"
                                        value="Female"
                                        id="genderFemale"
                                        checked={gender === "Female"}
                                        onChange={() => setGender("Female")}
                                    />
                                    <label className="form-check-label" htmlFor="genderFemale">Female</label>
                                </div>
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-bold">Birthdate</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    value={birthdate}
                                    onChange={(e) => setBirthdate(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="mb-4">
                                <label className="form-label fw-bold">Department</label>
                                <select
                                    className="form-select"
                                    value={depId}
                                    onChange={(e) => setDepId(e.target.value)}
                                    required
                                >
                                    {departments.map((dept) => (
                                        <option key={dept.id} value={dept.id}>
                                            {dept.depName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="d-flex justify-content-end gap-2">
                                <button type="button" className="btn px-4" onClick={() => setShowCreateForm(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn px-4">
                                    Save
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container-fluid my-4 px-4">
            <div className="text-center mb-4">
                <h1 className="fw-bold">Employee Management System</h1>
            </div>

            <div className="row g-4">
                <div className="col-md-3 col-lg-2">
                    <div className="card shadow-sm">
                        <div className="card-header fw-bold">
                            Departments
                        </div>
                        <div className="card-body">
                            {departments.map((dept) => (
                                <div key={dept.id} className="form-check mb-2">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id={`dept-${dept.id}`}
                                        checked={selectedDepartments.includes(dept.id)}
                                        onChange={() => handleDepartmentChange(dept.id)}
                                    />
                                    <label className="form-check-label w-100 cursor-pointer" htmlFor={`dept-${dept.id}`}>
                                        {dept.depName}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="col-md-9 col-lg-10">
                    <div className="card shadow-sm p-4 bg-white">
                        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">

                            <div className="d-flex gap-2 w-100 w-sm-auto">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Tìm kiếm nhân viên theo họ tên..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    style={{ width: "1000px" }}
                                />
                                <button className="btn px-4 bg-info" onClick={() => setShowCreateForm(true)}>
                                    Create Employee
                                </button>
                            </div>
                        </div>

                        <div className="table-responsive">
                            <table className="table table-bordered table-striped table-hover align-middle mb-0">
                                <thead className="text-center">
                                    <tr>
                                        <th style={{ width: "60px" }}>ID</th>
                                        <th>Name</th>
                                        <th>Salary</th>
                                        <th>Gender</th>
                                        <th>Department</th>
                                        <th>Dependents</th>
                                        <th>Project (Totals Hours)</th>
                                        <th style={{ width: "100px" }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {employeeList.length > 0 ? (
                                        employeeList.map((emp) => (
                                            <tr key={emp.id}>
                                                <td className="text-center font-monospace">{emp.id}</td>
                                                <td className="fw-semibold">{emp.fullName}</td>
                                                <td>{Number(emp.empSalary || 0).toLocaleString("vi-VN")} VND</td>
                                                <td className="text-center">{emp.empGender}</td>
                                                <td>{emp.departmentName}</td>
                                                <td className="text-center">{emp.dependentCount} Người</td>
                                                <td className="small text-muted">{emp.projectDisplay}</td>
                                                 <td className="text-center">
                                                    <button className="btn btn-sm w-100" onClick={() => handleDelete(emp.id)}>
                                                        Delete
                                                    </button>
                                                </td> 
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="8" className="text-center text-muted py-4">
                                                No employees found matching the criteria.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default EmployeeListPage;