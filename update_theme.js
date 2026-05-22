 const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'client', 'src');

function updateFiles(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            updateFiles(fullPath);
        } else if (fullPath.endsWith('.css') && file !== 'index.css') {
            let content = fs.readFileSync(fullPath, 'utf8');

            // Shadows
            content = content.replace(/box-shadow:\s*[^;]+(?:#000|#111|black)\s*(!important)?;/gi, 'box-shadow: var(--shadow) $1;');

            // Borders
            content = content.replace(/border(-[a-z]+)?:\s*[0-9.]+px\s+solid\s+(#[0-9a-fA-F]{3,6}|black|transparent)[^;]*;/gi, (match) => {
                if (match.includes('transparent')) return match;
                return match.replace(/(?:#[0-9a-fA-F]{3,6}|black)/i, 'var(--border-color)');
            });
            content = content.replace(/border-color:\s*(#[0-9a-fA-F]{3,6}|black)[^;]*;/gi, 'border-color: var(--border-color);');

            // Backgrounds
            content = content.replace(/background(-color)?:\s*#(?:fff|ffffff|f5f5f0|111|111111|000|000000)[^;]*;/gi, (match) => {
                // If it was white/light, map to bg-secondary, if dark map to bg-primary (since we're inverted now)
                return match.replace(/#(?:fff|ffffff|f5f5f0)/ji, 'var(--bg-secondary)')
                    .replace(/#(?:111|111111|000|000000)/ji, 'var(--bg-primary)');
            });
            content = content.replace(/background:\s*radial-gradient[^;]+;/gi, 'background: none;');
            content = content.replace(/background-image:\s*radial-gradient[^;]+;/gi, '/* removed radial bg */');

            // Text Colors
            content = content.replace(/color:\s*#(?:111|111111|000|000000)[^;]*;/gi, 'color: var(--text-primary);');
            content = content.replace(/color:\s*#(?:fff|ffffff|f5f5f0)[^;]*;/gi, 'color: var(--text-primary);'); // in dark mode both should probably just use text-primary or secondary

            // Border radius (make things rounded)
            content = content.replace(/border-radius:\s*0[^;]*;/gi, 'border-radius: 12px;');

            // Transforms (Brutalist -> Smooth)
            content = content.replace(/transform:\s*translate\([^)]+\);/gi, 'transform: translateY(-4px) scale(1.02);');
            content = content.replace(/transform:\s*translate\([-0-9px]+,\s*[-0-9px]+\)[^;]*;/gi, 'transform: translateY(-4px) scale(1.02);');

            fs.writeFileSync(fullPath, content);
            console.log("Updated: " + fullPath);
        }
    }
}

updateFiles(srcDir);
console.log('Update complete.');
