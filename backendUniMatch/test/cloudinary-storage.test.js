const assert = require('node:assert/strict');
const { Readable, Writable } = require('node:stream');
const test = require('node:test');
const createCloudinaryStorage = require('../cloudinary-storage');

test('uploads image streams and returns Multer-compatible file information', async () => {
    const expectedResult = {
        secure_url: 'https://images.example.test/room.webp',
        public_id: 'unimatch_rooms/room',
        bytes: 42
    };
    let uploadOptions;
    const cloudinary = {
        uploader: {
            upload_stream(options, callback) {
                uploadOptions = options;
                const stream = new Writable({
                    write(chunk, encoding, done) {
                        done();
                    }
                });
                stream.once('finish', () => callback(null, expectedResult));
                return stream;
            }
        }
    };
    const storage = createCloudinaryStorage(cloudinary);
    const fileInfo = await new Promise((resolve, reject) => {
        storage._handleFile({}, { stream: Readable.from(['image data']) }, (error, info) => {
            if (error) return reject(error);
            resolve(info);
        });
    });

    assert.deepEqual(uploadOptions, {
        folder: 'unimatch_rooms',
        resource_type: 'image',
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp']
    });
    assert.deepEqual(fileInfo, {
        path: expectedResult.secure_url,
        filename: expectedResult.public_id,
        size: expectedResult.bytes
    });
});

test('deletes uploaded images by Cloudinary public ID', async () => {
    let destroyed;
    const cloudinary = {
        uploader: {
            destroy(publicId, options, callback) {
                destroyed = { publicId, options };
                callback(null, { result: 'ok' });
            }
        }
    };
    const storage = createCloudinaryStorage(cloudinary);

    await new Promise((resolve, reject) => {
        storage._removeFile({}, { filename: 'unimatch_rooms/room' }, (error) => {
            if (error) return reject(error);
            resolve();
        });
    });
    assert.deepEqual(destroyed, {
        publicId: 'unimatch_rooms/room',
        options: { resource_type: 'image' }
    });
});
