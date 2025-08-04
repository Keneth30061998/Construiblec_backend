const { Storage } = require('@google-cloud/storage');
const { format } = require('util');
const { parse } = require('url');
const { v4: uuidv4 } = require('uuid');

const uuid = uuidv4();

// Usa solo el nombre del bucket (NO la URL completa)
const storage = new Storage({
  projectId: "construiblec-88bb2",
  keyFilename: './serviceAccountKey.json'
});

const bucket = storage.bucket("gs://construiblec-88bb2.firebasestorage.app/");

module.exports = (file, pathImage, deletePathImage) => {
  return new Promise((resolve, reject) => {
    // 🔍 Borrar imagen anterior si se proporcionó
    if (deletePathImage) {
      try {
        const parsedUrl = parse(deletePathImage);
        const filePath = parsedUrl.pathname.slice(23); // Elimina "/o/"
        const fileToDelete = bucket.file(filePath);

        fileToDelete.delete()
          .then(() => console.log('Imagen borrada con éxito'))
          .catch(err => console.error('Error al borrar imagen:', err.message));
      } catch (err) {
        console.error('Error al procesar deletePathImage:', err.message);
      }
    }

    // ✅ Validación: pathImage es obligatorio
    if (!pathImage) {
      return reject('pathImage es requerido');
    }

    const fileUpload = bucket.file(pathImage);

    const blobStream = fileUpload.createWriteStream({
      metadata: {
        contentType: 'image/png',
        metadata: {
          firebaseStorageDownloadTokens: uuid,
        }
      },
      resumable: false
    });

    blobStream.on('error', (error) => {
      console.error('Error al subir archivo a Firebase:', error.message);
      reject('No se pudo subir la imagen');
    });

    blobStream.on('finish', () => {
      const publicUrl = format(
        `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(fileUpload.name)}?alt=media&token=${uuid}`
      );
      console.log('URL DE CLOUD STORAGE:', publicUrl);
      resolve(publicUrl);
    });

    blobStream.end(file.buffer);
  });
};
