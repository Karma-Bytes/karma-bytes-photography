const fs = require('fs');
const path = require('path');

const directories = ['action', 'bees', 'birds', 'creepy_crawlers', 'deer', 'flowers', 'food', 'fungi', 'funny', 'landscapes', 'random', 'skyscapes', 'trees'];
const photoData = {};

directories.forEach(dir => {
    const dirPath = path.join(__dirname, dir);
    if (fs.existsSync(dirPath)) {
        const files = fs.readdirSync(dirPath).filter(file => /\.(jpg|jpeg|png|webp)$/i.test(file));
        photoData[dir] = files;
    }
});

fs.writeFileSync(path.join(__dirname, 'photos.json'), JSON.stringify(photoData, null, 2));
console.log('photos.json generated successfully.');
