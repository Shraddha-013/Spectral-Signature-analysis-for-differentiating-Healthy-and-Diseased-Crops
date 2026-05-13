import matplotlib.pyplot as plt
import matplotlib
matplotlib.use('Agg')
import numpy as np
import io
import base64
from datetime import datetime

class GraphVisualizer:
    @staticmethod
    def disease_healthy_ratio_chart(top_prediction, all_predictions, output_path=None):
        fig, ax = plt.subplots(figsize=(10, 8))
        
        diseased_conf = top_prediction.get('confidence', 0)
        healthy_conf = 0
        
        for pred in all_predictions:
            if 'healthy' in pred['disease'].lower():
                healthy_conf += pred['confidence']
        
        healthy_conf = min(healthy_conf, 1 - diseased_conf)
        
        labels = ['Diseased', 'Healthy']
        sizes = [diseased_conf, healthy_conf]
        colors = ['#ff4444', '#44ff44']
        explode = (0.1, 0)
        
        ax.pie(sizes, explode=explode, labels=labels, colors=colors,
               autopct='%1.1f%%', startangle=90, shadow=True)
        
        ax.set_title(f'{top_prediction.get("crop", "Crop")} - Diseased vs Healthy')
        ax.axis('equal')
        
        plt.tight_layout()
        
        buf = io.BytesIO()
        plt.savefig(buf, format='png', dpi=150, bbox_inches='tight')
        buf.seek(0)
        img_base64 = base64.b64encode(buf.read()).decode('utf-8')
        plt.close()
        return img_base64
    
    @staticmethod
    def confidence_bar_chart(all_predictions, output_path=None):
        fig, ax = plt.subplots(figsize=(12, 6))
        
        diseases = [p['disease'] for p in all_predictions[:5]]
        confidences = [p['confidence'] * 100 for p in all_predictions[:5]]
        
        colors = plt.cm.RdYlGn(np.linspace(0, 1, len(diseases)))
        bars = ax.barh(diseases, confidences, color=colors)
        
        ax.set_xlabel('Confidence %')
        ax.set_title('Disease Confidence Scores')
        ax.set_xlim([0, 100])
        
        for bar, conf in zip(bars, confidences):
            ax.text(conf + 1, bar.get_y() + bar.get_height()/2, f'{conf:.1f}%', va='center')
        
        plt.tight_layout()
        
        buf = io.BytesIO()
        plt.savefig(buf, format='png', dpi=150, bbox_inches='tight')
        buf.seek(0)
        img_base64 = base64.b64encode(buf.read()).decode('utf-8')
        plt.close()
        return img_base64

