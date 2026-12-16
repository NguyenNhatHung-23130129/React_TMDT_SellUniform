
import type { ChangeEvent } from 'react';

interface Props {
    onImageChange: (file: File | null) => void;
    disabled?: boolean;
}
function ImageUpload({ onImageChange, disabled }: Props) {
    function handleImage(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0] ?? null;
        if (!file) {onImageChange(null);
            return;
        }
        if (!file.type.startsWith("image/")) return;

        onImageChange(file);
    }
    return (
        <div>
            <input type="file" name="file" onChange={handleImage} disabled={disabled} required />
        </div>
    );
}

export default ImageUpload;
