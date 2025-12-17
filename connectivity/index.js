const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();


app.use(cors());
app.use(bodyParser.json()); 
app.use(express.urlencoded({ extended: true })); 


mongoose.connect("mongodb+srv://bindusrimunagala:sravyabindu@cluster0.8cn5x.mongodb.net/exam", {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error("MongoDB Connection Error:", err));


const studentSchema = new mongoose.Schema({
    name: String,
    rollNo: String,
    mobile: Number,
    email: String
});
const Student = mongoose.model("student_details", studentSchema);

// Faculty Schema and Model
const facultySchema = new mongoose.Schema({
    facultyId: String,
    name: String,
    education: String,
    department: String,
    mobileno: Number,
    email: String
});
const Faculty = mongoose.model("faculty_details", facultySchema);

// API Endpoint to Add Student

app.post("/addStudent", async (req, res) => {
    try {
        const { name, rollNo, mobile, email } = req.body;
        const existingStudent = await Student.findOne({ rollNo });
        if (existingStudent) {
            return res.status(400).json({ success: false, message: "Roll number already exists!" });
        }
        const newStudent = new Student({ name, rollNo, mobile, email });
        await newStudent.save();

        res.json({ success: true, message: "Student added successfully!" });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error adding student", error: err.message });
    }
});

// API Endpoint to Get Student Details
app.get("/getStudent/:rollNo", async (req, res) => {
    try {
        const student = await Student.findOne({ rollNo: req.params.rollNo });
        if (!student) {
            return res.status(404).json({ success: false, message: "Student not found" });
        }
        res.json({ success: true, student });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching student details", error: err.message });
    }
});

// API Endpoint to Add Faculty
app.post("/addFaculty", async (req, res) => {
    try {
        const { facultyId, name, education, department, mobileno, email } = req.body;
        const newFaculty = new Faculty({ facultyId, name, education, department, mobileno, email });
        await newFaculty.save();
        res.json({ success: true, message: "Faculty added successfully!" });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error adding faculty", error: err.message });
    }
});

// API Endpoint to Get Faculty Details
app.get("/getFaculty/:facultyId", async (req, res) => {
    try {
        const faculty = await Faculty.findOne({ facultyId: req.params.facultyId });
        if (!faculty) {
            return res.status(404).json({ success: false, message: "Faculty not found" });
        }
        res.json({ success: true, faculty });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching faculty details", error: err.message });
    }
});

const adminCredentials = { username: "admin", password: "1234" };

// Login API
app.post("/login", async (req, res) => {
    const { username, password, role } = req.body;
    try {
        if (role === "admin") {
            if (username === adminCredentials.username && password === adminCredentials.password) {
                return res.json({ success: true, redirectTo: "admin.html" });
            } else {
                return res.status(401).json({ success: false, message: "Invalid admin credentials" });
            }
        } else if (role === "student") {
            const student = await Student.findOne({ name: username, rollNo: password });
            if (student) {
                return res.json({ 
                    success: true, 
                    redirectTo: "student.html",
                    rollNo: student.rollNo  
                });
            } else {
                return res.status(401).json({ success: false, message: "Invalid student credentials" });
            }
        } else if (role === "faculty") {
            const faculty = await Faculty.findOne({ name: username, facultyId: password });
            if (faculty) {
                return res.json({ success: true, redirectTo: "faculty.html", facultyId: faculty.facultyId });
            } else {
                return res.status(401).json({ success: false, message: "Invalid faculty credentials" });
            }
        } 
    } catch (err) {
        return res.status(500).json({ success: false, message: "Server error", error: err.message });
    }
});



const QuestionSchema = new mongoose.Schema({
    subject: String,
    question: String,
    options: [String],
    correctOption: String
});

const Question = mongoose.model("question_details", QuestionSchema);

app.post("/addQuestion", async (req, res) => {
    try {
        const { subject, question, options, correctOption } = req.body;
        
    
        if (!subject || !question || !options || options.length !== 4 || !correctOption) {
            return res.status(400).json({ success: false, message: "Invalid request data" });
        }

        const newQuestion = new Question({ subject, question, options, correctOption });
        await newQuestion.save();

        res.json({ success: true, message: "Question added successfully!" });
    } catch (err) {
        console.error("Error adding question:", err);
        res.status(500).json({ success: false, message: "Error adding question", error: err.message });
    }
});

// API to Get All Unique Subjects
app.get("/subjects", async (req, res) => {
    try {
        const subjects = await Question.distinct("subject"); 
        res.json(subjects.map(sub => ({ name: sub })));
    } catch (error) {
        console.error("Error fetching subjects:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// API to Get Questions Based on Subject
app.get("/get-questions", async (req, res) => {
    try {
        const subject = req.query.subject;

        if (!subject) {
            return res.status(400).json({ message: "Subject is required" });
        }

        const questions = await Question.find({ subject: subject });

        if (!questions || questions.length === 0) {
            return res.status(404).json({ message: "No questions found for this subject" });
        }

        res.json(questions);
    } catch (error) {
        console.error("Error fetching questions:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
const examSchema = new mongoose.Schema({
    examID: { type: String, required: true },
    subject: { type: String, required: true },
    accessTime: { type: String, required: true },
    endTime: { type: String, required: true },
    duration: { type: String, required: true },
    date: { type: String, required: true },
    selectedQuestions: [
        {
            question: { type: String, required: true },
         
        }
    ]
});

const Exam = mongoose.model('Exam', examSchema);

// Store exam data endpoint
app.post('/store-exam', async (req, res) => {
    const examData = req.body;
    if (!examData || Object.keys(examData).length === 0) {
        return res.status(400).json({ error: "Invalid exam data" });
    }
// Create a new exam document
const newExam = new Exam({
    examID: examData.examID,
    subject: examData.subject,
    accessTime: examData.accessTime,
    endTime: examData.endTime,
    duration: examData.duration,
    date: examData.date,
    selectedQuestions: examData.selectedQuestions.map(q => ({
        question: q.question
    }))
});

try {
    
    await newExam.save();
    console.log("Stored Exam:", newExam);
    res.status(201).json({ message: "Exam stored successfully" });
} catch (error) {
    console.error("Error storing exam:", error);
    res.status(500).json({ error: "Error storing exam data in the database" });
}
});

app.get("/get-tests", async (req, res) => {
    try {
        const { date, time } = req.query;
        console.log("Received Request:", { date, time });

        if (!date || !time) {
            console.log(" Error: Date and time are required");
            return res.status(400).json({ error: "Date and time are required" });
        }

        const exams = await Exam.find({ date }); 
        console.log(`🔍 Found ${exams.length} exams for date ${date}`);

        if (exams.length === 0) {
            console.log("No exams available today.");
            return res.json({ success: false, message: "No test available at this time" });
        }

        function convertToTimeObject(timeStr) {
            const [hours, minutes] = timeStr.split(":").map(Number);
            const dateObj = new Date();
            dateObj.setHours(hours, minutes, 0, 0);
            return dateObj;
        }

        const currentTime = convertToTimeObject(time);
        
        let availableExams = exams.filter((exam) => {
            const accessTime = convertToTimeObject(exam.accessTime);
            const endTime = convertToTimeObject(exam.endTime);

            console.log(` Checking exam: ${exam.examID}`);
            console.log(` Access Time: ${accessTime}, End Time: ${endTime}, Current Time: ${currentTime}`);

            return currentTime >= accessTime && currentTime <= endTime;
        });

        if (availableExams.length === 0) {
            console.log("No valid exam found!");
            return res.json({ success: false, message: "No test available at this time" });
        }

        console.log(" Returning valid exams:", availableExams.map((exam) => exam.examID));
        res.json({ success: true, exams: availableExams });

    } catch (error) {
        console.error("Error fetching exams:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
app.get("/get-test", async (req, res) => {
    try {
        const { examID } = req.query;

        if (!examID) {
            return res.status(400).json({ success: false, message: "Exam ID is required" });
        }

        const exam = await Exam.findOne({ examID });

        if (!exam) {
            return res.status(404).json({ success: false, message: "Exam not found" });
        }

        const questionsWithOptions = await Promise.all(
            exam.selectedQuestions.map(async (q) => {
                const questionData = await Question.findOne({ question: q.question });
                return {
                    question: q.question,
                    options: questionData ? questionData.options : [],
                };
            })
        );

        res.json({ success: true, test: { ...exam._doc, selectedQuestions: questionsWithOptions } });
    } catch (error) {
        console.error("Error fetching exam:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
});
const examResponseSchema = new mongoose.Schema({
    examID: { type: String, required: true },
    studentRollNo: { type: String, required: true },
    responses: [
        {
            question: { type: String, required: true },
            options: { type: [String], default: ["NaN"] } 
        }
    ]
});


const ExamResponse = mongoose.model('ExamResponse', examResponseSchema);
app.post('/store-exam-response', async (req, res) => {
    const responseData = req.body;

    if (!responseData || !responseData.examID || !responseData.studentRollNo || !responseData.responses) {
        return res.status(400).json({ error: "Invalid response data" });
    }

    const newResponse = new ExamResponse({
        examID: responseData.examID,
        studentRollNo: responseData.studentRollNo,
        responses: responseData.responses.map(q => ({
            question: q.question,
            options: (Array.isArray(q.options) && q.options.length > 0) ? q.options : ["NaN"] 
        }))
    });

    try {
        await newResponse.save();
        console.log(" Exam response stored:", newResponse);
        res.status(201).json({ message: "Exam response stored successfully" });
    } catch (error) {
        console.error("Error storing exam response:", error);
        res.status(500).json({ error: "Error storing exam response in the database" });
    }
});
const resultSchema = new mongoose.Schema({
    examID: String,
    studentRollNo: String,
    responses: Array,  
});

const ExamResponses = mongoose.model("examresponses", resultSchema);

// Fetch all responses for a given student and examID
app.get("/get-responses", async (req, res) => {
    const { studentRollNo } = req.query; 

    try {
      
        const responseRecords = await ExamResponses.find({ studentRollNo });

        if (responseRecords.length === 0) {
            return res.json([]);
        }

        
        const allQuestions = responseRecords.flatMap(record => record.responses.map(resp => resp.question));

        const questionDetails = await Question.find({ question: { $in: allQuestions } });

        
        const correctOptionsMap = {};
        questionDetails.forEach(q => {
            correctOptionsMap[q.question] = q.correctOption;
        });

       
        const updatedRecords = responseRecords.map(record => ({
            ...record._doc,
            responses: record.responses.map(response => ({
                ...response,
                correctOption: correctOptionsMap[response.question] || "N/A" 
            }))
        }));

        return res.json(updatedRecords);

    } catch (error) {
        console.error("Error fetching responses:", error);
        res.status(500).json({ error: "Server error" });
    }
});


// Check if the student has attempted the test
app.get("/check-attempted", async (req, res) => {
    const { examID, studentRollNo } = req.query;

    try {
        const responseRecord = await ExamResponses.findOne({ examID, studentRollNo });
        if (responseRecord) {
            return res.json({ attempted: true });
        } else {
            return res.json({ attempted: false });
        }
    } catch (error) {
        console.error("Error checking attempt:", error);
        res.status(500).json({ error: "Server error" });
    }
});


// Route to fetch question details (only the correct option)
app.get('/get-question-details', async (req, res) => {
    try {
        const questions = await Question.find({}, { question: 1, correctOption: 1 }).lean();
        
        if (!questions || questions.length === 0) {
            return res.status(404).json({ message: 'No questions found' });
        }

        res.json(questions);
    } catch (error) {
        console.error('Error fetching question details:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

app.get('/get-question_details', async (req, res) => {
    try {
      
        const questions = await Question.find({}, { question: 1, correctOption: 1 }).lean();
        
      
        if (!questions || questions.length === 0) {
            return res.status(404).json({ message: 'No questions found' });
        }

       
        const questionsDict = {};
        questions.forEach(q => {
            questionsDict[q.question] = q.correctOption;
        });

       
        console.log(questionsDict);


        res.json(questionsDict);
    } catch (error) {
        console.error('Error fetching question details:', error);
        res.status(500).json({ message: 'Server error' });
    }
});






//storing marks into database
const MarksSchema = new mongoose.Schema({
    examID: String,
    studentRollNo: String,
    score: String
});

const Marks = mongoose.model("marks", MarksSchema);

// Middleware
app.use(express.json());

app.post('/store-marks', async (req, res) => {
    const { examID, studentRollNo, score, totalQuestions } = req.body;

    const scoreFraction = `${score}`;

    try {
        const marks = new Marks({ examID, studentRollNo, score: scoreFraction });
        await marks.save();
        res.status(200).send({ message: 'Marks stored successfully' });
    } catch (error) {
        console.error("Error saving marks:", error);
        res.status(500).send({ message: 'Failed to store marks' });
    }
});

app.get('/api/getMarks/:rollNo', async (req, res) => {
    const { rollNo } = req.params;  

    try {
    
        const marksRecords = await Marks.find({ studentRollNo: rollNo });

      
        if (marksRecords.length === 0) {
            return res.status(404).json({ message: 'No marks found for this student' });
        }

        res.status(200).json(marksRecords);
    } catch (error) {
        console.error("Error fetching marks:", error);
        res.status(500).send({ message: 'Failed to fetch marks' });
    }
});

app.get('/api/getQuestions/:examID/:studentRollNo', async (req, res) => {
    const { examID, studentRollNo } = req.params;

    try {
        const examResponses = await ExamResponses.findOne({ examID, studentRollNo });

        if (!examResponses) {
            return res.status(404).json({ message: 'No responses found for this exam and student.' });
        }

        res.status(200).json(examResponses);
    } catch (error) {
        console.error('Error fetching questions:', error);
        res.status(500).json({ message: 'Failed to fetch questions.' });
    }
});
const studentsSchema = new mongoose.Schema({
    examID: String,
    studentRollNo: String,
    score: String
});

const StudentMarks = mongoose.models.marks || mongoose.model("marks", studentsSchema);

// API Endpoint
app.post("/getResult", async (req, res) => {
    const { rollNo } = req.body;

    try {
        const students = await StudentMarks.find({ studentRollNo: rollNo });
        if (!students.length) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: "Server error", error });
    }
});
//  API Endpoint to get results by examID
app.post("/getExamResults", async (req, res) => {
    const { examID } = req.body;

    try {
        const examResults = await StudentMarks.find({ examID });
        if (!examResults.length) {
            return res.status(404).json({ message: "No results found for this exam ID" });
        }
        res.json(examResults);
    } catch (error) {
        res.status(500).json({ message: "Server error", error });
    }
});
app.get("/getAllExamIDs", async (req, res) => {
    try {
        const examIDs = await StudentMarks.distinct("examID");
        res.json(examIDs);
    } catch (error) {
        res.status(500).json({ message: "Server error", error });
    }
});

app.get("/get_students", async (req, res) => {
    try {
        const students = await Student.find({});
        res.json(students); // Ensure this is an array
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching student details", error: err.message });
    }
});

app.get('/get_faculty', async (req, res) => {
    try {
        const faculty = await Faculty.find();
        res.json(faculty);
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching faculty details", error: error.message });
    }
});



// Start Server
app.listen(3001, () => {
    console.log("Server is running on port 3001");
});
