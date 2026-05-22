const fs = require('fs');

function replacePrefix(filepath) {
    let content = fs.readFileSync(filepath, 'utf8');
    content = content.replace(/(?<=[\"\'\`\s\.]|^)ad-/g, 'admin-');
    fs.writeFileSync(filepath, content);
}

replacePrefix('client/src/pages/AdminDashboard.jsx');
replacePrefix('client/src/pages/AdminDashboard.css');
console.log("Done");
