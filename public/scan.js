const fs = require('fs');
const path = require('path');

const directories = ['action', 'bees', 'birds', 'creepy_crawlers', 'deer', 'flowers', 'food', 'fungi', 'funny', 'landscapes', 'random', 'skyscapes', 'trees'];

function buildCatalog(rootDir) {
  const photoData = {};
  directories.forEach(dir => {
    const dirPath = path.join(rootDir, dir);
    photoData[dir] = [];
    if (!fs.existsSync(dirPath)) return;
    photoData[dir] = fs.readdirSync(dirPath)
      .filter(file => /\.(jpe?g|png|webp|gif)$/i.test(file))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
  });
  return photoData;
}

function writeCatalog(rootDir) {
  const photoData = buildCatalog(rootDir);
  fs.writeFileSync(path.join(rootDir, 'photos.json'), JSON.stringify(photoData, null, 2));
  return photoData;
}

if (require.main === module) {
  const photoData = writeCatalog(__dirname);
  const total = Object.values(photoData).reduce((sum, files) => sum + files.length, 0);
  console.log(`photos.json updated with ${total} photo${total === 1 ? '' : 's'}.`);
  Object.entries(photoData).forEach(([folder, files]) => {
    if (files.length) console.log(`  ${folder}: ${files.length}`);
  });
}

module.exports = { directories, buildCatalog, writeCatalog };
