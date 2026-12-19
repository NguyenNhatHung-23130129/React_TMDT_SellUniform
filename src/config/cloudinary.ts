export const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
export const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
export const CLOUDINARY_FOLDER = import.meta.env.VITE_CLOUDINARY_FOLDER;

export async function uploadToCloudinary(file: File): Promise<string> {

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', CLOUDINARY_FOLDER);

    const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`,
        { method: 'POST', body: formData },
    );

    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Cloudinary upload thất bại (${res.status}): ${text}`);
    }

    const data = await res.json();
    if (!data || !data.secure_url) {
        throw new Error('Cloudinary không trả về secure_url.');
    }
    return data.secure_url;
}
