import React, { useEffect, useRef, useState } from "react";
import "./sahayaka.css";

const knowledgeBase = {
  english: [
    {
      title: "Plant Health",
      items: [
        {
          question: "What are the signs of a healthy plant?",
          answer:
            "A healthy plant usually has green leaves, proper shape, steady growth, strong stems, and no unusual spots, holes, curling, or wilting."
        },
        {
          question: "How can I identify plant disease early?",
          answer:
            "Check plants regularly for yellowing, leaf spots, curling, wilting, drying, mold, rotting, or slow growth. Early observation helps control the problem faster."
        },
        {
          question: "Why are leaves turning yellow?",
          answer:
            "Leaves may turn yellow because of nutrient deficiency, overwatering, underwatering, disease, root damage, poor drainage, or pest attack."
        },
        {
          question: "Why are leaves drying or curling?",
          answer:
            "This can happen due to water stress, disease, pests, heat stress, chemical damage, or nutrient imbalance."
        }
      ]
    },
    {
      title: "Disease Detection",
      items: [
        {
          question: "Why are spots appearing on leaves?",
          answer:
            "Leaf spots may be caused by fungal or bacterial disease, pest damage, nutrient deficiency, or chemical burn."
        },
        {
          question: "What causes wilting in plants?",
          answer:
            "Wilting may be caused by lack of water, root damage, disease, poor soil drainage, or heat stress."
        },
        {
          question: "How do I know if my plant has a fungal disease?",
          answer:
            "Fungal disease often causes spots, powdery growth, rust-like marks, rotting, or mold on leaves, stems, or fruits."
        },
        {
          question: "How do I know if my plant has a bacterial disease?",
          answer:
            "Bacterial disease may show water-soaked lesions, soft rot, leaf blight, yellow halos, or sticky ooze in some cases."
        }
      ]
    },
    {
      title: "Disease Care",
      items: [
        {
          question: "How do I know if my plant has a viral disease?",
          answer:
            "Viral disease often causes leaf curling, mosaic patterns, yellow patches, stunted growth, and deformed leaves."
        },
        {
          question: "How can I prevent crop diseases?",
          answer:
            "Use clean seeds, keep the field clean, avoid overcrowding, rotate crops, manage water properly, and inspect plants regularly."
        },
        {
          question: "How do diseases spread from one plant to another?",
          answer:
            "Diseases can spread through wind, water, soil, insects, infected tools, seeds, and contact between plants."
        },
        {
          question: "What should I do when I first notice disease symptoms?",
          answer:
            "Remove badly affected parts, check nearby plants, avoid spreading infection, and begin the correct treatment quickly."
        }
      ]
    },
    {
      title: "Protection",
      items: [
        {
          question: "How can I stop disease from spreading in the field?",
          answer:
            "Remove infected plants or leaves, disinfect tools, improve airflow, avoid excess moisture, and use preventive treatment if needed."
        },
        {
          question: "Can plant diseases be treated naturally?",
          answer:
            "Some can be managed with neem-based products, biological control, sanitation, crop rotation, and better field care, especially in early stages."
        },
        {
          question: "When should I use fungicide or pesticide?",
          answer:
            "Use them only after identifying the problem properly. Fungicides are used for fungal diseases, while pesticides are used for insect or pest problems."
        },
        {
          question: "How often should crops be watered?",
          answer:
            "Watering depends on crop type, soil, weather, and growth stage. The soil should stay moist but not waterlogged."
        }
      ]
    },
    {
      title: "Soil And Nutrition",
      items: [
        {
          question: "How do I avoid overwatering crops?",
          answer:
            "Water only when needed, check soil moisture, improve drainage, and avoid watering too frequently."
        },
        {
          question: "What type of soil is best for healthy crop growth?",
          answer:
            "Well-drained, fertile soil with good organic matter is best for most crops."
        },
        {
          question: "Why is soil pH important for crops?",
          answer:
            "Soil pH affects how well plants absorb nutrients. If pH is too high or too low, plant growth becomes weak."
        },
        {
          question: "How do I improve soil fertility?",
          answer:
            "Add compost, organic matter, balanced fertilizer, and correct nutrient deficiencies based on soil condition or test results."
        }
      ]
    },
    {
      title: "Crop Nutrition And Pests",
      items: [
        {
          question: "What are the important nutrients crops need?",
          answer:
            "Crops mainly need nitrogen, phosphorus, and potassium, along with secondary nutrients and micronutrients like zinc, iron, and magnesium."
        },
        {
          question: "How do I know if a crop has nutrient deficiency?",
          answer:
            "Symptoms may include yellow leaves, poor growth, weak stems, leaf discoloration, or reduced yield."
        },
        {
          question: "What are common pest problems in crops?",
          answer:
            "Common pests include aphids, whiteflies, thrips, caterpillars, borers, mites, and beetles."
        },
        {
          question: "How can I protect crops from pests?",
          answer:
            "Monitor regularly, remove infested parts, use traps, encourage beneficial insects, and apply suitable pest control when needed."
        }
      ]
    },
    {
      title: "Weather And Yield",
      items: [
        {
          question: "How does weather affect crop health?",
          answer:
            "Rain, humidity, heat, cold, and wind all affect crop growth, disease spread, and pest activity."
        },
        {
          question: "How does rainfall affect crop disease?",
          answer:
            "Excess rainfall increases leaf wetness and humidity, which often helps fungal and bacterial diseases spread."
        },
        {
          question: "How does temperature affect crop growth?",
          answer:
            "Very high or very low temperature can stress plants, reduce growth, and increase the chance of disease or pest damage."
        },
        {
          question: "How can I improve crop yield?",
          answer:
            "Use healthy seeds, good soil, balanced fertilizer, correct watering, timely pest and disease control, and proper field management."
        }
      ]
    },
    {
      title: "Farm Management",
      items: [
        {
          question: "What farming practices help reduce crop loss?",
          answer:
            "Crop rotation, field sanitation, proper spacing, timely irrigation, balanced nutrition, and regular monitoring help reduce loss."
        },
        {
          question: "How can I keep crops healthy throughout the season?",
          answer:
            "Inspect crops often, water properly, control pests and diseases early, maintain soil fertility, and keep the field clean."
        },
        {
          question: "What is the best way to monitor crop health regularly?",
          answer:
            "Visit the field often, observe leaves and stems closely, check for pests, disease signs, and growth changes, and act early."
        },
        {
          question: "How can I choose disease-resistant varieties?",
          answer:
            "Select varieties known for resistance, suited to local climate and common local disease problems."
        }
      ]
    },
    {
      title: "Season Planning",
      items: [
        {
          question: "What precautions should I take before the next planting season?",
          answer:
            "Remove old crop residue, clean tools, improve soil health, rotate crops, and use healthy seeds or planting material."
        },
        {
          question: "What are the common reasons for poor crop growth?",
          answer:
            "Poor growth may happen due to bad soil, wrong watering, nutrient deficiency, pests, disease, weather stress, or poor-quality seed."
        },
        {
          question: "How can I recover crops after disease attack?",
          answer:
            "Remove infected parts, treat the cause, improve nutrition and watering, reduce stress, and continue monitoring the crop closely."
        }
      ]
    }
  ],
  kannada: [
    {
      title: "ಸಸ್ಯ ಆರೋಗ್ಯ",
      items: [
        {
          question: "ಆರೋಗ್ಯಕರ ಸಸ್ಯದ ಲಕ್ಷಣಗಳು ಯಾವುವು?",
          answer:
            "ಆರೋಗ್ಯಕರ ಸಸ್ಯದಲ್ಲಿ ಸಾಮಾನ್ಯವಾಗಿ ಹಸಿರು ಎಲೆಗಳು, ಸರಿಯಾದ ಆಕಾರ, ಸ್ಥಿರ ಬೆಳವಣಿಗೆ, ಬಲವಾದ ಕಾಂಡಗಳು ಇರುತ್ತವೆ ಮತ್ತು ಅಸಾಮಾನ್ಯ ಕಲೆಗಳು, ರಂಧ್ರಗಳು, ಮಡಿತ ಅಥವಾ ಒಣಗುವಿಕೆ ಕಾಣಿಸುವುದಿಲ್ಲ."
        },
        {
          question: "ಸಸ್ಯ ರೋಗವನ್ನು ಆರಂಭದಲ್ಲೇ ಹೇಗೆ ಗುರುತಿಸಬಹುದು?",
          answer:
            "ಎಲೆ ಹಳದಿಯಾಗುವುದು, ಎಲೆಗಳಲ್ಲಿ ಕಲೆಗಳು, ಮಡಿತ, ಒಣಗುವುದು, ಹುಳುಕು, ಕುಲುಮೆ ಅಥವಾ ನಿಧಾನ ಬೆಳವಣಿಗೆ ಇತ್ಯಾದಿಗಳನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ. ಆರಂಭದಲ್ಲೇ ಗಮನಿಸಿದರೆ ಸಮಸ್ಯೆಯನ್ನು ಬೇಗ ನಿಯಂತ್ರಿಸಬಹುದು."
        },
        {
          question: "ಎಲೆಗಳು ಏಕೆ ಹಳದಿಯಾಗುತ್ತವೆ?",
          answer:
            "ಪೋಷಕಾಂಶ ಕೊರತೆ, ಹೆಚ್ಚು ನೀರು, ಕಡಿಮೆ ನೀರು, ರೋಗ, ಬೇರು ಹಾನಿ, ನೀರು ನಿಂತುಹೋಗುವುದು ಅಥವಾ ಕೀಟ ದಾಳಿಯಿಂದ ಎಲೆಗಳು ಹಳದಿಯಾಗಬಹುದು."
        },
        {
          question: "ಎಲೆಗಳು ಏಕೆ ಒಣಗುತ್ತವೆ ಅಥವಾ ಮಡಚಿಕೊಳ್ಳುತ್ತವೆ?",
          answer:
            "ನೀರಿನ ಒತ್ತಡ, ರೋಗ, ಕೀಟಗಳು, ಹೆಚ್ಚುವರಿ ಉಷ್ಣತೆ, ರಾಸಾಯನಿಕ ಹಾನಿ ಅಥವಾ ಪೋಷಕಾಂಶ ಅಸಮತೋಲನದಿಂದ ಇದು ಸಂಭವಿಸಬಹುದು."
        }
      ]
    },
    {
      title: "ರೋಗ ಗುರುತು",
      items: [
        {
          question: "ಎಲೆಗಳಲ್ಲಿ ಕಲೆಗಳು ಏಕೆ ಕಾಣಿಸುತ್ತವೆ?",
          answer:
            "ಎಲೆಗಳ ಮೇಲಿನ ಕಲೆಗಳು ಶಿಲೀಂಧ್ರ ಅಥವಾ ಬ್ಯಾಕ್ಟೀರಿಯಾ ರೋಗ, ಕೀಟ ಹಾನಿ, ಪೋಷಕಾಂಶ ಕೊರತೆ ಅಥವಾ ರಾಸಾಯನಿಕ ಸುಡುವಿಕೆಯಿಂದ ಕಾಣಿಸಬಹುದು."
        },
        {
          question: "ಸಸ್ಯಗಳಲ್ಲಿ ಒಣಗುತಿರುವಿಕೆ ಅಥವಾ ಬಾಡಿಕೆ ಏಕೆ ಉಂಟಾಗುತ್ತದೆ?",
          answer:
            "ನೀರಿನ ಕೊರತೆ, ಬೇರು ಹಾನಿ, ರೋಗ, ನೀರು ಸರಿಯಾಗಿ ಹೊರಹೋಗದ ಮಣ್ಣು ಅಥವಾ ಉಷ್ಣ ಒತ್ತಡದಿಂದ ಬಾಡಿಕೆ ಉಂಟಾಗಬಹುದು."
        },
        {
          question: "ನನ್ನ ಸಸ್ಯಕ್ಕೆ ಶಿಲೀಂಧ್ರ ರೋಗ ಇದೆಯೇ ಎಂಬುದು ಹೇಗೆ ತಿಳಿಯುತ್ತದೆ?",
          answer:
            "ಶಿಲೀಂಧ್ರ ರೋಗದಲ್ಲಿ ಸಾಮಾನ್ಯವಾಗಿ ಕಲೆಗಳು, ಪುಡಿಯಂತಹ ಬೆಳವಣಿಗೆ, ಜಂಗುಬಣ್ಣದ ಗುರುತುಗಳು, ಕುಲುಮೆ ಅಥವಾ ಎಲೆ, ಕಾಂಡ, ಹಣ್ಣುಗಳ ಮೇಲೆ ಹುಳುಕು ಕಾಣಬಹುದು."
        },
        {
          question: "ನನ್ನ ಸಸ್ಯಕ್ಕೆ ಬ್ಯಾಕ್ಟೀರಿಯಾ ರೋಗ ಇದೆಯೇ ಎಂಬುದು ಹೇಗೆ ತಿಳಿಯುತ್ತದೆ?",
          answer:
            "ಬ್ಯಾಕ್ಟೀರಿಯಾ ರೋಗದಲ್ಲಿ ನೀರಿನಿಂದ ನೆನೆದಂತಿರುವ ಗಾಯಗಳು, ಮೃದುವಾದ ಕುಲುಮೆ, ಎಲೆ ಸುಡುವಿಕೆ, ಹಳದಿ ವಲಯಗಳು ಅಥವಾ ಕೆಲವೊಮ್ಮೆ ಅಂಟುವ ದ್ರವ ಕಾಣಬಹುದು."
        }
      ]
    },
    {
      title: "ರೋಗ ನಿರ್ವಹಣೆ",
      items: [
        {
          question: "ನನ್ನ ಸಸ್ಯಕ್ಕೆ ವೈರಸ್ ರೋಗ ಇದೆಯೇ ಎಂಬುದು ಹೇಗೆ ತಿಳಿಯುತ್ತದೆ?",
          answer:
            "ವೈರಸ್ ರೋಗದಲ್ಲಿ ಸಾಮಾನ್ಯವಾಗಿ ಎಲೆ ಮಡಿತ, ಮೋಸಾಯಿಕ್ ವಿನ್ಯಾಸ, ಹಳದಿ ಚುಕ್ಕೆಗಳು, ಕುಂಠಿತ ಬೆಳವಣಿಗೆ ಮತ್ತು ವಕ್ರ ಎಲೆಗಳು ಕಾಣಿಸುತ್ತವೆ."
        },
        {
          question: "ಬೆಳೆ ರೋಗಗಳನ್ನು ಹೇಗೆ ತಡೆಯಬಹುದು?",
          answer:
            "ಶುಚಿಯಾದ ಬೀಜ ಬಳಸಿ, ಹೊಲವನ್ನು ಸ್ವಚ್ಛವಾಗಿಡಿ, ಗಿಡಗಳನ್ನು ಅತಿಯಾಗಿ ಗಿಚ್ಚಬೇಡಿ, ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ, ಸರಿಯಾಗಿ ನೀರು ನಿರ್ವಹಿಸಿ ಮತ್ತು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ."
        },
        {
          question: "ರೋಗಗಳು ಒಂದು ಸಸ್ಯದಿಂದ ಮತ್ತೊಂದು ಸಸ್ಯಕ್ಕೆ ಹೇಗೆ ಹರಡುತ್ತವೆ?",
          answer:
            "ಗಾಳಿ, ನೀರು, ಮಣ್ಣು, ಕೀಟಗಳು, ಸೋಂಕಿತ ಉಪಕರಣಗಳು, ಬೀಜಗಳು ಹಾಗೂ ಸಸ್ಯಗಳ ಪರಸ್ಪರ ಸಂಪರ್ಕದ ಮೂಲಕ ರೋಗಗಳು ಹರಡಬಹುದು."
        },
        {
          question: "ಮೊದಲ ಬಾರಿ ರೋಗ ಲಕ್ಷಣಗಳು ಕಂಡಾಗ ನಾನು ಏನು ಮಾಡಬೇಕು?",
          answer:
            "ತೀವ್ರವಾಗಿ ಬಾಧಿತ ಭಾಗಗಳನ್ನು ತೆಗೆದುಹಾಕಿ, ಪಕ್ಕದ ಸಸ್ಯಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ಸೋಂಕು ಹರಡದಂತೆ ಜಾಗ್ರತೆ ವಹಿಸಿ ಮತ್ತು ಸರಿಯಾದ ಚಿಕಿತ್ಸೆಯನ್ನು ಬೇಗ ಪ್ರಾರಂಭಿಸಿ."
        }
      ]
    },
    {
      title: "ರಕ್ಷಣೆ",
      items: [
        {
          question: "ಹೊಲದಲ್ಲಿ ರೋಗ ಹರಡುವುದನ್ನು ನಾನು ಹೇಗೆ ತಡೆದುಕೊಳ್ಳಬಹುದು?",
          answer:
            "ಸೋಂಕಿತ ಗಿಡಗಳು ಅಥವಾ ಎಲೆಗಳನ್ನು ತೆಗೆದುಹಾಕಿ, ಉಪಕರಣಗಳನ್ನು ಶುದ್ಧಗೊಳಿಸಿ, ಗಾಳಿ ಹರಿವು ಉತ್ತಮವಾಗಿರಲಿ, ಹೆಚ್ಚು ತೇವ ತಪ್ಪಿಸಿ ಮತ್ತು ಅಗತ್ಯವಿದ್ದರೆ ಮುನ್ನೆಚ್ಚರಿಕಾ ಚಿಕಿತ್ಸೆ ನೀಡಿ."
        },
        {
          question: "ಸಸ್ಯ ರೋಗಗಳನ್ನು ನೈಸರ್ಗಿಕವಾಗಿ ಚಿಕಿತ್ಸೆ ಮಾಡಬಹುದೇ?",
          answer:
            "ಕೆಲವು ರೋಗಗಳನ್ನು ಬೇವು ಆಧಾರಿತ ಉತ್ಪನ್ನಗಳು, ಜೈವ ನಿಯಂತ್ರಣ, ಸ್ವಚ್ಛತೆ, ಬೆಳೆ ಪರಿವರ್ತನೆ ಮತ್ತು ಉತ್ತಮ ಹೊಲದ ಆರೈಕೆಯಿಂದ ನಿಯಂತ್ರಿಸಬಹುದು, ವಿಶೇಷವಾಗಿ ಆರಂಭಿಕ ಹಂತದಲ್ಲಿ."
        },
        {
          question: "ಫಂಗಿಸೈಡ್ ಅಥವಾ ಪೆಸ್ಟಿಸೈಡ್ ಅನ್ನು ಯಾವಾಗ ಬಳಿಸಬೇಕು?",
          answer:
            "ಮೊದಲು ಸಮಸ್ಯೆಯನ್ನು ಸರಿಯಾಗಿ ಗುರುತಿಸಿದ ನಂತರವೇ ಬಳಸಿ. ಫಂಗಿಸೈಡ್‌ಗಳು ಶಿಲೀಂಧ್ರ ರೋಗಗಳಿಗೆ, ಪೆಸ್ಟಿಸೈಡ್‌ಗಳು ಕೀಟ ಅಥವಾ ಪೀಡಕ ಸಮಸ್ಯೆಗಳಿಗೆ ಬಳಸಲಾಗುತ್ತದೆ."
        },
        {
          question: "ಬೆಳೆಗಳಿಗೆ ಎಷ್ಟು ಅವಧಿಗೆ ಒಮ್ಮೆ ನೀರು ಹಾಕಬೇಕು?",
          answer:
            "ನೀರಾವರಿ ಅವಧಿ ಬೆಳೆ, ಮಣ್ಣು, ಹವಾಮಾನ ಮತ್ತು ಬೆಳವಣಿಗೆಯ ಹಂತದ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿರುತ್ತದೆ. ಮಣ್ಣು ಒದ್ದೆಯಾಗಿರಲಿ ಆದರೆ ನೀರು ನಿಂತಿರಬಾರದು."
        }
      ]
    },
    {
      title: "ಮಣ್ಣು ಮತ್ತು ಪೋಷಕಾಂಶ",
      items: [
        {
          question: "ಬೆಳೆಗಳಿಗೆ ಹೆಚ್ಚು ನೀರು ಹೋಗದಂತೆ ಹೇಗೆ ತಡೆಯಬಹುದು?",
          answer:
            "ಅಗತ್ಯವಿದ್ದಾಗ ಮಾತ್ರ ನೀರು ಹಾಕಿ, ಮಣ್ಣಿನ ತೇವಾಂಶ ಪರಿಶೀಲಿಸಿ, ನೀರು ಸರಿಯಾಗಿ ಹೊರಹೋಗುವ ವ್ಯವಸ್ಥೆ ಮಾಡಿಸಿ ಮತ್ತು ಆಗಾಗ್ಗೆ ನೀರು ಹಾಕುವುದನ್ನು ತಪ್ಪಿಸಿ."
        },
        {
          question: "ಆರೋಗ್ಯಕರ ಬೆಳೆ ಬೆಳವಣಿಗೆಗೆ ಯಾವ ತರಹದ ಮಣ್ಣು ಉತ್ತಮ?",
          answer:
            "ನೀರು ಸರಿಯಾಗಿ ಹೊರಹೋಗುವ, ಸಾರುಪೂರ್ಣ ಹಾಗೂ ಸಾಕಷ್ಟು ಸಸ್ಯಜ ಪದಾರ್ಥವಿರುವ ಮಣ್ಣು ಬಹುತೇಕ ಬೆಳೆಗಳಿಗೆ ಉತ್ತಮ."
        },
        {
          question: "ಮಣ್ಣಿನ pH ಬೆಳೆಗಳಿಗೆ ಏಕೆ ಮುಖ್ಯ?",
          answer:
            "ಮಣ್ಣಿನ pH ಸಸ್ಯಗಳು ಪೋಷಕಾಂಶಗಳನ್ನು ಹೇಗೆ ಶೋಷಿಸಿಕೊಳ್ಳುತ್ತವೆ ಎಂಬುದನ್ನು ಪ್ರಭಾವಿಸುತ್ತದೆ. pH ತುಂಬಾ ಹೆಚ್ಚಾಗಿದ್ದರೆ ಅಥವಾ ಕಡಿಮೆಯಾಗಿದ್ದರೆ ಸಸ್ಯದ ಬೆಳವಣಿಗೆ ದುರ್ಬಲವಾಗುತ್ತದೆ."
        },
        {
          question: "ಮಣ್ಣಿನ ಸಾರತೆಯನ್ನು ಹೇಗೆ ಹೆಚ್ಚಿಸಬಹುದು?",
          answer:
            "ಕಾಂಪೋಸ್ಟ್, ಸಸ್ಯಜ ಪದಾರ್ಥ, ಸಮತೋಲನ ಗೊಬ್ಬರ ಸೇರಿಸಿ ಮತ್ತು ಮಣ್ಣಿನ ಸ್ಥಿತಿ ಅಥವಾ ಪರೀಕ್ಷಾ ಫಲಿತಾಂಶದ ಆಧಾರದ ಮೇಲೆ ಪೋಷಕಾಂಶ ಕೊರತೆ ಸರಿಪಡಿಸಿ."
        }
      ]
    },
    {
      title: "ಪೋಷಕಾಂಶ ಮತ್ತು ಕೀಟಗಳು",
      items: [
        {
          question: "ಬೆಳೆಗಳಿಗೆ ಅಗತ್ಯವಾದ ಮುಖ್ಯ ಪೋಷಕಾಂಶಗಳು ಯಾವುವು?",
          answer:
            "ಬೆಳೆಗಳಿಗೆ ಮುಖ್ಯವಾಗಿ ನೈಟ್ರೋಜನ್, ಫಾಸ್ಫರಸ್ ಮತ್ತು ಪೊಟ್ಯಾಸಿಯಮ್ ಬೇಕಾಗುತ್ತದೆ. ಜೊತೆಗೆ ಜಿಂಕ್, ಕಬ್ಬಿಣ ಮತ್ತು ಮ್ಯಾಗ್ನೀಷಿಯಮ್ ಮುಂತಾದ ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳೂ ಅಗತ್ಯವಿರುತ್ತವೆ."
        },
        {
          question: "ಬೆಳೆಗೆ ಪೋಷಕಾಂಶ ಕೊರತೆ ಇದೆ ಎಂಬುದು ಹೇಗೆ ತಿಳಿಯುತ್ತದೆ?",
          answer:
            "ಹಳದಿ ಎಲೆಗಳು, ದುರ್ಬಲ ಬೆಳವಣಿಗೆ, ಸಣ್ಣ ಕಾಂಡಗಳು, ಎಲೆ ಬಣ್ಣ ಬದಲಾವಣೆ ಅಥವಾ ಕಡಿಮೆ ಉತ್ಪಾದನೆ ಇವು ಪೋಷಕಾಂಶ ಕೊರತೆಯ ಲಕ್ಷಣಗಳಾಗಿರಬಹುದು."
        },
        {
          question: "ಬೆಳೆಗಳಲ್ಲಿ ಸಾಮಾನ್ಯ ಕೀಟ ಸಮಸ್ಯೆಗಳು ಯಾವುವು?",
          answer:
            "ಆಫಿಡ್‌ಗಳು, ವೈಟ್‌ಫ್ಲೈಗಳು, ಥ್ರಿಪ್ಸ್, ಹುಳುಗಳು, ಬೋರರ್‌ಗಳು, ಮೈಟ್ಸ್ ಮತ್ತು ಬೀಟಲ್‌ಗಳು ಸಾಮಾನ್ಯ ಕೀಟಗಳಾಗಿವೆ."
        },
        {
          question: "ಬೆಳೆಗಳನ್ನು ಕೀಟಗಳಿಂದ ಹೇಗೆ ರಕ್ಷಿಸಬಹುದು?",
          answer:
            "ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ, ತೀವ್ರವಾಗಿ ಹಾನಿಗೊಂಡ ಭಾಗಗಳನ್ನು ತೆಗೆದುಹಾಕಿ, ಟ್ರ್ಯಾಪ್‌ಗಳನ್ನು ಬಳಸಿ, ಉಪಕಾರಿ ಕೀಟಗಳನ್ನು ಉತ್ತೇಜಿಸಿ ಮತ್ತು ಅಗತ್ಯವಿದ್ದರೆ ಸೂಕ್ತ ಕೀಟ ನಿಯಂತ್ರಣ ಕ್ರಮ ಕೈಗೊಳ್ಳಿ."
        }
      ]
    },
    {
      title: "ಹವಾಮಾನ ಮತ್ತು ಉತ್ಪಾದನೆ",
      items: [
        {
          question: "ಹವಾಮಾನವು ಬೆಳೆ ಆರೋಗ್ಯದ ಮೇಲೆ ಹೇಗೆ ಪರಿಣಾಮ ಬೀರುತ್ತದೆ?",
          answer:
            "ಮಳೆ, ತೇವಾಂಶ, ಬಿಸಿಲು, ಚಳಿ ಮತ್ತು ಗಾಳಿ ಇವೆಲ್ಲವೂ ಬೆಳೆ ಬೆಳವಣಿಗೆ, ರೋಗ ಹರಡುವಿಕೆ ಮತ್ತು ಕೀಟ ಚಟುವಟಿಕೆಯ ಮೇಲೆ ಪರಿಣಾಮ ಬೀರುತ್ತವೆ."
        },
        {
          question: "ಮಳೆಯು ಬೆಳೆ ರೋಗದ ಮೇಲೆ ಹೇಗೆ ಪರಿಣಾಮ ಬೀರುತ್ತದೆ?",
          answer:
            "ಹೆಚ್ಚು ಮಳೆಯಾದರೆ ಎಲೆಗಳ ಮೇಲೆ ತೇವ ಹೆಚ್ಚಾಗುತ್ತದೆ ಮತ್ತು ತೇವಾಂಶವೂ ಹೆಚ್ಚುತ್ತದೆ. ಇದರಿಂದ ಶಿಲೀಂಧ್ರ ಮತ್ತು ಬ್ಯಾಕ್ಟೀರಿಯಾ ರೋಗಗಳು ವೇಗವಾಗಿ ಹರಡಬಹುದು."
        },
        {
          question: "ತಾಪಮಾನವು ಬೆಳೆ ಬೆಳವಣಿಗೆಯ ಮೇಲೆ ಹೇಗೆ ಪರಿಣಾಮ ಬೀರುತ್ತದೆ?",
          answer:
            "ಅತಿಯಾಗಿ ಹೆಚ್ಚು ಅಥವಾ ಕಡಿಮೆ ತಾಪಮಾನವು ಸಸ್ಯಗಳಿಗೆ ಒತ್ತಡ ಉಂಟುಮಾಡಿ ಬೆಳವಣಿಗೆಯನ್ನು ಕಡಿಮೆ ಮಾಡಬಹುದು ಮತ್ತು ರೋಗ ಅಥವಾ ಕೀಟ ಹಾನಿಯ ಸಾಧ್ಯತೆಯನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ."
        },
        {
          question: "ಬೆಳೆ ಉತ್ಪಾದನೆಯನ್ನು ಹೇಗೆ ಹೆಚ್ಚಿಸಬಹುದು?",
          answer:
            "ಆರೋಗ್ಯಕರ ಬೀಜ, ಉತ್ತಮ ಮಣ್ಣು, ಸಮತೋಲನ ಗೊಬ್ಬರ, ಸರಿಯಾದ ನೀರಾವರಿ, ಸಮಯಕ್ಕೆ ಸರಿಯಾದ ರೋಗ ಮತ್ತು ಕೀಟ ನಿಯಂತ್ರಣ ಹಾಗೂ ಸರಿಯಾದ ಹೊಲ ನಿರ್ವಹಣೆ ಮೂಲಕ ಉತ್ಪಾದನೆಯನ್ನು ಹೆಚ್ಚಿಸಬಹುದು."
        }
      ]
    },
    {
      title: "ಹೊಲ ನಿರ್ವಹಣೆ",
      items: [
        {
          question: "ಬೆಳೆ ನಷ್ಟವನ್ನು ಕಡಿಮೆ ಮಾಡಲು ಯಾವ ಕೃಷಿ ಪದ್ಧತಿಗಳು ಸಹಾಯಕ?",
          answer:
            "ಬೆಳೆ ಪರಿವರ್ತನೆ, ಹೊಲದ ಸ್ವಚ್ಛತೆ, ಸರಿಯಾದ ಅಂತರ, ಸಮಯಕ್ಕೆ ಸರಿಯಾದ ನೀರಾವರಿ, ಸಮತೋಲನ ಪೋಷಕಾಂಶ ಮತ್ತು ನಿಯಮಿತ ಮೇಲ್ವಿಚಾರಣೆ ಬೆಳೆ ನಷ್ಟವನ್ನು ಕಡಿಮೆ ಮಾಡುತ್ತದೆ."
        },
        {
          question: "ಪೂರಾ ಹಂಗಾಮಿನಲ್ಲಿ ಬೆಳೆಗಳನ್ನು ಆರೋಗ್ಯಕರವಾಗಿ ಹೇಗೆ ಇಡಬಹುದು?",
          answer:
            "ಬೆಳೆಗಳನ್ನು ಆಗಾಗ್ಗೆ ಪರಿಶೀಲಿಸಿ, ಸರಿಯಾಗಿ ನೀರು ಹಾಕಿ, ಕೀಟ ಮತ್ತು ರೋಗಗಳನ್ನು ಆರಂಭದಲ್ಲೇ ನಿಯಂತ್ರಿಸಿ, ಮಣ್ಣಿನ ಸಾರತೆಯನ್ನು ಉಳಿಸಿ ಮತ್ತು ಹೊಲವನ್ನು ಸ್ವಚ್ಛವಾಗಿಡಿ."
        },
        {
          question: "ಬೆಳೆ ಆರೋಗ್ಯವನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸುವ ಅತ್ಯುತ್ತಮ ವಿಧಾನ ಯಾವುದು?",
          answer:
            "ಹೊಲಕ್ಕೆ ಆಗಾಗ್ಗೆ ಭೇಟಿ ನೀಡಿ, ಎಲೆ ಮತ್ತು ಕಾಂಡಗಳನ್ನು ಹತ್ತಿರದಿಂದ ನೋಡಿ, ಕೀಟಗಳು, ರೋಗ ಲಕ್ಷಣಗಳು ಮತ್ತು ಬೆಳವಣಿಗೆಯ ಬದಲಾವಣೆಗಳನ್ನು ಗಮನಿಸಿ, ಬೇಗ ಕ್ರಮ ಕೈಗೊಳ್ಳಿ."
        },
        {
          question: "ರೋಗ ನಿರೋಧಕ ಜಾತಿಗಳನ್ನು ನಾನು ಹೇಗೆ ಆಯ್ಕೆ ಮಾಡಬಹುದು?",
          answer:
            "ಸ್ಥಳೀಯ ಹವಾಮಾನ ಮತ್ತು ಸಾಮಾನ್ಯ ರೋಗ ಸಮಸ್ಯೆಗಳಿಗೆ ಸೂಕ್ತವಾಗಿರುವ, ರೋಗ ನಿರೋಧಕತೆಯು ತಿಳಿದಿರುವ ಜಾತಿಗಳನ್ನು ಆರಿಸಿ."
        }
      ]
    },
    {
      title: "ಮುಂದಿನ ಹಂಗಾಮಿನ ಯೋಜನೆ",
      items: [
        {
          question: "ಮುಂದಿನ ಬಿತ್ತನೆ ಹಂಗಾಮಿಗೂ ಮುನ್ನ ನಾನು ಯಾವ ಮುನ್ನೆಚ್ಚರಿಕೆ ಕ್ರಮಗಳನ್ನು ಕೈಗೊಳ್ಳಬೇಕು?",
          answer:
            "ಹಳೆಯ ಬೆಳೆ ಅವಶೇಷಗಳನ್ನು ತೆಗೆದುಹಾಕಿ, ಉಪಕರಣಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ, ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಸುಧಾರಿಸಿ, ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ ಮತ್ತು ಆರೋಗ್ಯಕರ ಬೀಜ ಅಥವಾ ನೆಡುವ ವಸ್ತು ಬಳಸಿ."
        },
        {
          question: "ಬೆಳೆ ಬೆಳವಣಿಗೆ ದುರ್ಬಲವಾಗಲು ಸಾಮಾನ್ಯ ಕಾರಣಗಳು ಯಾವುವು?",
          answer:
            "ಕೆಟ್ಟ ಮಣ್ಣು, ತಪ್ಪಾದ ನೀರಾವರಿ, ಪೋಷಕಾಂಶ ಕೊರತೆ, ಕೀಟಗಳು, ರೋಗ, ಹವಾಮಾನ ಒತ್ತಡ ಅಥವಾ ಕಳಪೆ ಗುಣಮಟ್ಟದ ಬೀಜದಿಂದ ಬೆಳವಣಿಗೆ ದುರ್ಬಲವಾಗಬಹುದು."
        },
        {
          question: "ರೋಗದ ದಾಳಿಯ ನಂತರ ಬೆಳೆಗಳನ್ನು ಹೇಗೆ ಮರುಸ್ಥಾಪಿಸಬಹುದು?",
          answer:
            "ಸೋಂಕಿತ ಭಾಗಗಳನ್ನು ತೆಗೆದುಹಾಕಿ, ಕಾರಣಕ್ಕೆ ತಕ್ಕ ಚಿಕಿತ್ಸೆ ನೀಡಿ, ಪೋಷಕಾಂಶ ಮತ್ತು ನೀರಾವರಿ ಸುಧಾರಿಸಿ, ಒತ್ತಡ ಕಡಿಮೆ ಮಾಡಿ ಮತ್ತು ಬೆಳೆಗಳನ್ನು ನಿಕಟವಾಗಿ ಗಮನಿಸುತ್ತಿರಿ."
        }
      ]
    }
  ]
};

const getLanguageContent = (language) =>
  knowledgeBase[language] && knowledgeBase[language].length > 0
    ? knowledgeBase[language]
    : knowledgeBase.english;

const buildQuestionGroups = (language) =>
  getLanguageContent(language).map((group) => ({
    title: group.title,
    questions: group.items.map((item) => item.question)
  }));

const createWelcomeMessage = () => ({
  type: "bot",
  textEnglish:
    "Hello, I am Sahayaka. Ask any below questions. I will give you relevent answer.",
  textKannada:
    "ನಮಸ್ಕಾರ, ನಾನು ಸಹಾಯಕ. ಕೆಳಗೆ ಯಾವುದೇ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ. ನಾನು ನಿಮಗೆ ಸೂಕ್ತವಾದ ಉತ್ತರವನ್ನು ನೀಡುತ್ತೇನೆ.",
  tone: "welcome"
});

const unsupportedMessage = {
  english:
    "I can answer only the supported questions in this chat. Please choose one of the listed crop questions below.",
  kannada:
    "ಈ ಚಾಟ್‌ನಲ್ಲಿ ಬೆಂಬಲಿತ ಪ್ರಶ್ನೆಗಳಿಗೆ ಮಾತ್ರ ನಾನು ಉತ್ತರಿಸಬಹುದು. ದಯವಿಟ್ಟು ಕೆಳಗಿನ ಪಟ್ಟಿಯಲ್ಲಿರುವ ಬೆಳೆ ಪ್ರಶ್ನೆಗಳಲ್ಲಿ ಒಂದನ್ನು ಆಯ್ಕೆ ಮಾಡಿ."
};

function Sahayaka({ onClose }) {
  const [messages, setMessages] = useState([createWelcomeMessage()]);
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState("english");
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const chatContainerRef = useRef(null);
  const recognitionRef = useRef(null);
  const silenceTimeoutRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      recognitionRef.current = null;
      return undefined;
    }

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.language = language === "kannada" ? "kn-IN" : "en-US";

    recognitionRef.current.onstart = () => {
      setIsListening(true);
      setInterimTranscript("");
      setInput("");
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
      setInterimTranscript("");
    };

    recognitionRef.current.onresult = (event) => {
      let interim = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += `${transcript} `;
        } else {
          interim += transcript;
        }
      }

      setInterimTranscript(interim);

      if (finalTranscript) {
        setInput((prev) => `${prev}${finalTranscript}`.trim());
      }

      clearTimeout(silenceTimeoutRef.current);

      if (event.results[event.results.length - 1].isFinal) {
        silenceTimeoutRef.current = setTimeout(() => {
          if (recognitionRef.current) {
            recognitionRef.current.stop();
          }
        }, 3000);
      }
    };

    recognitionRef.current.onerror = () => {
      setInterimTranscript("");
    };

    return () => {
      clearTimeout(silenceTimeoutRef.current);
    };
  }, [language]);

  useEffect(() => {
    if (!chatContainerRef.current) {
      return;
    }

    requestAnimationFrame(() => {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    });
  }, [messages]);

  const hasKannadaSupport = knowledgeBase.kannada.length > 0;
  const isKannadaActive = language === "kannada" && hasKannadaSupport;
  const languageContent = getLanguageContent(language);
  const activeQuestionGroups = buildQuestionGroups(language);
  const allEntries = languageContent.flatMap((group) => group.items);

  const findAnswer = (question) => {
    const normalizedQuestion = question.trim().toLowerCase();
    return allEntries.find((entry) => entry.question.trim().toLowerCase() === normalizedQuestion);
  };

  const addBotReply = (entry, userLanguage) => {
    if (entry) {
      if (userLanguage === "kannada" && hasKannadaSupport) {
        setMessages((prev) => [
          ...prev,
          {
            type: "bot",
            textEnglish: "",
            textKannada: entry.answer
          }
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          textEnglish: entry.answer,
          textKannada: ""
        }
      ]);
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        type: "bot",
        textEnglish: userLanguage === "english" ? unsupportedMessage.english : "",
        textKannada: userLanguage === "kannada" ? unsupportedMessage.kannada : ""
      }
    ]);
  };

  const handleSendMessage = () => {
    const nextQuestion = input.trim();

    if (!nextQuestion) {
      return;
    }

    const userLanguage = language;
    const answerEntry = findAnswer(nextQuestion);

    setMessages((prev) => [
      ...prev,
      {
        type: "user",
        text: nextQuestion
      }
    ]);

    setInput("");
    setLoading(true);

    window.setTimeout(() => {
      addBotReply(answerEntry, userLanguage);
      setLoading(false);
    }, 450);
  };

  const handleQuickQuestion = (question) => {
    setInput(question);
  };

  const handleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert("Voice input not supported in your browser. Please use Chrome, Edge, or Safari.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      clearTimeout(silenceTimeoutRef.current);
      return;
    }

    setInput("");
    recognitionRef.current.start();
  };

  const handleClearChat = () => {
    setMessages([createWelcomeMessage()]);
    setInput("");
    setInterimTranscript("");
    setLoading(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const displayText = input || interimTranscript;

  return (
    <div className="sahayaka-container">
      <div className="sahayaka-card">
        <div className="sahayaka-header">
          <div>
            <h2>Sahayaka</h2>
            <p>
              {isKannadaActive
                ? "ಬಳಕೆದಾರರಿಂದ ನಿರೀಕ್ಷಿಸಬಹುದಾದ ಅತ್ಯಂತ ಸಂಭಾವ್ಯ ಪ್ರಶ್ನೆಗಳು."
                : "The most likely questions to expect from users."}
            </p>
          </div>
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="language-toggle">
          <button
            className={language === "english" ? "active" : ""}
            onClick={() => setLanguage("english")}
          >
            English
          </button>
          <button
            className={language === "kannada" ? "active" : ""}
            onClick={() => setLanguage("kannada")}
            disabled={!hasKannadaSupport}
            title={hasKannadaSupport ? "Kannada" : "Kannada support coming soon"}
          >
            ಕನ್ನಡ
          </button>
        </div>

        <div className="chat-messages" ref={chatContainerRef}>
          

          {messages.map((msg, idx) => (
            <div key={`${msg.type}-${idx}`} className={`message ${msg.type}`}>
              {msg.type === "bot" ? (
                <div className="bot-message">
                  <div className="avatar bot-avatar">AI</div>
                  <div className={`content ${msg.tone === "welcome" ? "welcome-content" : ""}`}>
                    <p>
                      {isKannadaActive && msg.textKannada
                        ? msg.textKannada
                        : msg.textEnglish || msg.textKannada}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="user-message">
                  <div className="content">{msg.text}</div>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="message bot">
              <div className="bot-message">
                <div className="avatar bot-avatar">AI</div>
                <div className="loading-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="faq-section">
          <p className="faq-title">
            {isKannadaActive ? "ಸಹಾಯಕ ತಿಳಿದಿರುವ ಪ್ರಶ್ನೆಗಳು" : "Questions Sahayaka knows"}
          </p>
          {activeQuestionGroups.map((group) => (
            <div className="faq-group" key={group.title}>
              <p className="faq-group-title">{group.title}</p>
              <div className="faq-buttons">
                {group.questions.map((question) => (
                  <button key={question} onClick={() => handleQuickQuestion(question)}>
                    {question}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="input-section">
          <div className="input-controls">
            <div className="textarea-wrapper">
              <textarea
                value={displayText}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  isKannadaActive
                    ? "ಪಟ್ಟಿಯಲ್ಲಿರುವ ಪ್ರಶ್ನೆಗಳನ್ನು ಮಾತ್ರ ಕೇಳಿ..."
                    : "Ask only a listed question..."
                }
                rows="1"
                className="input-field"
              />
              
            </div>

            <div className="button-group">
              <button
                className={`voice-btn ${isListening ? "listening" : ""}`}
                onClick={handleVoiceInput}
                title={isListening ? "Stop recording" : "Start recording"}
              >
                {isListening ? "■" : "🎤"}
              </button>
              <button
                className="send-btn"
                onClick={handleSendMessage}
                disabled={!input.trim() || loading}
                title="Send message"
              >
                Send
              </button>
              <button
                className="clear-btn"
                onClick={handleClearChat}
                title="Clear chat history"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sahayaka;
