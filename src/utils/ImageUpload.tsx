
interface Props {
    onImageChange: (file: File | null) => void;
}
function ImageUpload({ onImageChange }: Props) {
    function handleImage(e:any) {
        const file = e.target.files[0];
        if (!file || !file.type.startsWith("image/")) return;

        onImageChange(file);
    }
    return (
        <div>
            <input type="file" name="file" onChange={handleImage} required={true}/>
        </div>
    );
}

export default ImageUpload;
