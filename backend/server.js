const express = require("express");
const fs = require("fs");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const FILE = "./visitors.json";


// READ DATA FROM FILE
function readVisitors() {
    const data = fs.readFileSync(FILE, "utf8");
    return JSON.parse(data);
}


// WRITE DATA TO FILE
function writeVisitors(data) {
    fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

// HOME
app.get("/", (req, res) => {
    res.send("Apartment Visitor Management Server is running");
});

//READ DATA FROM FILE
app.get("/visitors", (req, res) => {
    const visitors = readVisitors();
    res.json(visitors);
});


//CREATE 
app.post("/visitors", (req, res) => {

    const visitors = readVisitors();

    const newVisitor = {
        id: Date.now(),
        ...req.body
    };

    visitors.push(newVisitor);

    writeVisitors(visitors);

    res.status(201).json(newVisitor);
});


//UPDATE DATA IN FILE
app.put("/visitors/:id", (req, res) => {

    const visitors = readVisitors();

    const id = Number(req.params.id);

    const index = visitors.findIndex(visitor => visitor.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "Visitor not found"
        });
    }

    visitors[index] = {
        ...visitors[index],
        ...req.body
    };

    writeVisitors(visitors);

    res.json(visitors[index]);
});


//DELETE DATA FROM FILE
app.delete("/visitors/:id", (req, res) => {

    const visitors = readVisitors();

    const id = Number(req.params.id);

    const filteredVisitors =
        visitors.filter(visitor => visitor.id !== id);

    if (filteredVisitors.length === visitors.length) {
        return res.status(404).json({
            message: "Visitor not found"
        });
    }

    writeVisitors(filteredVisitors);

    res.json({
        message: "Visitor deleted successfully"
    });
});


//START SERVER
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});