import ImageCropPicker from "react-native-image-crop-picker";
import { Alert } from "react-native";

// Helper function for cropping
export const cropImage = async (imageUri: string): Promise<string | null> => {
  try {
    const cropped = await ImageCropPicker.openCropper({
      path: imageUri,
      cropping: true,
      freeStyleCropEnabled: true,
      cropperToolbarTitle: "Crop Image",
      mediaType: "photo",
    });
    return cropped.path;
  } catch (err) {
    return null;
  }
};
