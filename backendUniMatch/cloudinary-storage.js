function createCloudinaryStorage(cloudinary) {
    return {
        _handleFile(req, file, callback) {
            let callbackCalled = false;
            const finish = (error, info) => {
                if (callbackCalled) return;
                callbackCalled = true;
                callback(error, info);
            };
            const uploadStream = cloudinary.uploader.upload_stream({
                folder: 'unimatch_dacs',
                resource_type: 'image',
                allowed_formats: ['jpg', 'png', 'jpeg', 'webp']
            }, (error, result) => {
                if (error) return finish(error);
                if (!result || !result.secure_url || !result.public_id) {
                    return finish(new Error('Cloudinary không trả về thông tin ảnh hợp lệ.'));
                }
                finish(null, {
                    path: result.secure_url,
                    filename: result.public_id,
                    size: result.bytes
                });
            });
            file.stream.once('error', (error) => uploadStream.destroy(error));
            uploadStream.once('error', (error) => finish(error));
            file.stream.pipe(uploadStream);
        },
        _removeFile(req, file, callback) {
            if (!file.filename) return callback(null);
            cloudinary.uploader.destroy(file.filename, { resource_type: 'image' }, (error) => {
                callback(error || null);
            });
        }
    };
}

module.exports = createCloudinaryStorage;
