import cv2
import numpy as np
from PIL import Image, ImageEnhance
import os

class ImagePreprocessor:
    """Enhanced image preprocessing for crop disease detection"""
    
    @staticmethod
    def enhance_image_quality(image_path, target_size=(380, 380)):
        """
        Enhance image quality before model input
        - Normalize colors
        - Improve contrast
        - Reduce noise
        - Resize appropriately
        """
        # Read image
        img = cv2.imread(image_path)
        if img is None:
            raise ValueError(f"Cannot read image: {image_path}")
        
        # Convert BGR to RGB
        img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        
        # Apply CLAHE (Contrast Limited Adaptive Histogram Equalization)
        lab = cv2.cvtColor(img, cv2.COLOR_RGB2LAB)
        l, a, b = cv2.split(lab)
        
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        l = clahe.apply(l)
        
        img = cv2.merge([l, a, b])
        img = cv2.cvtColor(img, cv2.COLOR_LAB2RGB)
        
        # Denoise
        img = cv2.bilateralFilter(img, 9, 75, 75)
        
        # Resize
        img = cv2.resize(img, target_size, interpolation=cv2.INTER_LANCZOS4)
        
        # Normalize to 0-1
        img = img.astype(np.float32) / 255.0
        
        return img
    
    @staticmethod
    def apply_ndvi_preprocessing(image_path, target_size=(380, 380)):
        """
        Apply NDVI (Normalized Difference Vegetation Index) preprocessing
        Useful for identifying vegetation health
        """
        img = cv2.imread(image_path)
        if img is None:
            raise ValueError(f"Cannot read image: {image_path}")
        
        # Convert to RGB
        img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        
        # Extract channels
        red = img_rgb[:, :, 0].astype(float)
        green = img_rgb[:, :, 1].astype(float)
        blue = img_rgb[:, :, 2].astype(float)
        
        # NIR approximation using blue channel (plants reflect near-IR)
        nir = green + blue
        
        # Calculate NDVI
        ndvi = (nir - red) / (nir + red + 1e-8)
        
        # Normalize NDVI to 0-255
        ndvi_norm = ((ndvi + 1) / 2 * 255).astype(np.uint8)
        
        # Apply color map for visualization
        ndvi_colored = cv2.applyColorMap(ndvi_norm, cv2.COLORMAP_JET)
        
        # Resize
        ndvi_colored = cv2.resize(ndvi_colored, target_size, interpolation=cv2.INTER_LANCZOS4)
        
        # Convert back to RGB and normalize
        ndvi_colored = cv2.cvtColor(ndvi_colored, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0
        
        return ndvi_colored
    
    @staticmethod
    def augment_image(image, augmentation_type='basic'):
        """Apply advanced augmentations"""
        from PIL import ImageEnhance, ImageOps
        
        pil_image = Image.fromarray((image * 255).astype(np.uint8))
        
        if augmentation_type == 'brightness':
            enhancer = ImageEnhance.Brightness(pil_image)
            pil_image = enhancer.enhance(np.random.uniform(0.8, 1.2))
        
        elif augmentation_type == 'contrast':
            enhancer = ImageEnhance.Contrast(pil_image)
            pil_image = enhancer.enhance(np.random.uniform(0.8, 1.2))
        
        elif augmentation_type == 'saturation':
            enhancer = ImageEnhance.Color(pil_image)
            pil_image = enhancer.enhance(np.random.uniform(0.8, 1.2))
        
        elif augmentation_type == 'sharpness':
            enhancer = ImageEnhance.Sharpness(pil_image)
            pil_image = enhancer.enhance(np.random.uniform(0.8, 1.5))
        
        elif augmentation_type == 'rotation':
            angle = np.random.uniform(-15, 15)
            pil_image = pil_image.rotate(angle, expand=False, fillcolor=(255, 255, 255))
        
        return np.array(pil_image).astype(np.float32) / 255.0
    
    @staticmethod
    def preprocess_dataset(input_dir, output_dir, target_size=(380, 380)):
        """
        Preprocess entire dataset for training
        Applies enhancement and saves preprocessed images
        """
        os.makedirs(output_dir, exist_ok=True)
        
        for crop in os.listdir(input_dir):
            crop_path = os.path.join(input_dir, crop)
            if not os.path.isdir(crop_path):
                continue
            
            for split in ['train', 'test']:
                split_path = os.path.join(crop_path, split)
                if not os.path.exists(split_path):
                    continue
                
                for disease in os.listdir(split_path):
                    disease_path = os.path.join(split_path, disease)
                    if not os.path.isdir(disease_path):
                        continue
                    
                    output_path = os.path.join(
                        output_dir, crop, split, disease
                    )
                    os.makedirs(output_path, exist_ok=True)
                    
                    for img_file in os.listdir(disease_path):
                        if not img_file.lower().endswith(('.png', '.jpg', '.jpeg')):
                            continue
                        
                        img_path = os.path.join(disease_path, img_file)
                        output_img_path = os.path.join(output_path, img_file)
                        
                        try:
                            # Preprocess
                            enhanced_img = ImagePreprocessor.enhance_image_quality(
                                img_path, target_size
                            )
                            
                            # Save
                            enhanced_img_uint8 = (enhanced_img * 255).astype(np.uint8)
                            pil_img = Image.fromarray(enhanced_img_uint8)
                            pil_img.save(output_img_path)
                            
                            print(f"Processed: {output_img_path}")
                        except Exception as e:
                            print(f"Error processing {img_path}: {e}")
