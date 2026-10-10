const fs = require('fs');
const path = require('path');

const filesToUpdate = [
  { name: 'YogaMobilityPage.tsx', backHref: '/#programs' },
  { name: 'NutritionPlansPage.tsx', backHref: '/#programs' },
  { name: 'MuscleGainPage.tsx', backHref: '/#programs' },
  { name: 'FatLossPage.tsx', backHref: '/#programs' },
  { name: 'SarahJenkinsPage.tsx', backHref: '/#coaches' },
  { name: 'MarcusThornePage.tsx', backHref: '/#coaches' },
  { name: 'ElenaRodriguezPage.tsx', backHref: '/#coaches' },
  { name: 'DavidChenPage.tsx', backHref: '/#coaches' }
];

filesToUpdate.forEach(fileObj => {
  const filePath = path.join('c:/Users/Asus/vitalize/src/pages', fileObj.name);
  if (!fs.existsSync(filePath)) return;
  
  let content = fs.readFileSync(filePath, 'utf8');

  // Add useState and cn import
  if (!content.includes('useState')) {
    content = content.replace('import { Link } from \'react-router-dom\'', 'import { useState } from \'react\'\nimport { useNavigate } from \'react-router-dom\'\nimport { cn } from \'../lib/cn\'');
  }
  
  // Find component name
  const componentMatch = content.match(/export default function (\w+)\(\) \{/);
  if (!componentMatch) return;
  const componentName = componentMatch[1];
  
  // Replace function signature to include state
  const replacementState = `export default function ${componentName}() {
  const [isExiting, setIsExiting] = useState(false)
  const navigate = useNavigate()

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsExiting(true)
    setTimeout(() => {
      navigate('${fileObj.backHref}')
    }, 500)
  }
`;
  content = content.replace(new RegExp(`export default function ${componentName}\\(\\) \\{`), replacementState);

  // Replace article class
  content = content.replace(/<article className=\"([^\"]+)\">/, '<article className={cn("$1 transition-opacity duration-500", isExiting ? "opacity-0" : "opacity-100")}>');

  // Replace link with anchor calling handleBack
  // We look for <Link to="/#programs" ... > ... </Link>
  const linkRegex = new RegExp(`<Link to=\"${fileObj.backHref}\" className=\"([^\"]+)\">([\\s\\S]*?)<\\/Link>`);
  content = content.replace(linkRegex, `<a href="${fileObj.backHref}" onClick={handleBack} className="$1 cursor-pointer">$2</a>`);

  fs.writeFileSync(filePath, content);
  console.log('Updated ' + fileObj.name);
});
