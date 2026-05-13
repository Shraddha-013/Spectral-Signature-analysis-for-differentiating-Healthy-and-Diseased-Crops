import os
import sys

dataset_base = "../dataset"
crops = ["APPLE", "CASSAVA", "CHILLI", "CORN", "SUGAR CANE", "WHEAT"]

print("=" * 60)
print("DATASET DIAGNOSTIC")
print("=" * 60)

total_images = 0
for crop in crops:
    crop_path = os.path.join(dataset_base, crop)
    if not os.path.exists(crop_path):
        print(f"❌ {crop}: NOT FOUND")
        continue
    
    crop_images = 0
    for split in ["train", "test"]:
        split_path = os.path.join(crop_path, split)
        if not os.path.exists(split_path):
            print(f"   ❌ {split}: NOT FOUND")
            continue
        
        disease_dirs = [d for d in os.listdir(split_path) 
                       if os.path.isdir(os.path.join(split_path, d))]
        
        split_images = 0
        for disease in disease_dirs:
            disease_path = os.path.join(split_path, disease)
            img_count = len([f for f in os.listdir(disease_path) 
                           if f.lower().endswith(('.png', '.jpg', '.jpeg'))])
            split_images += img_count
        
        crop_images += split_images
        print(f"   ✓ {split}: {split_images} images across {len(disease_dirs)} disease types")
    
    total_images += crop_images
    print(f"✓ {crop}: {crop_images} total images\n")

print("=" * 60)
print(f"TOTAL IMAGES: {total_images}")
print("=" * 60)

if total_images == 0:
    print("\n⚠️  NO IMAGES FOUND!")
    print("Please ensure your dataset is in: ../dataset/")
    print("Structure should be: dataset/CROP/train(test)/DISEASE/images.jpg")
else:
    print(f"\n✅ Dataset is ready with {total_images} images!")
