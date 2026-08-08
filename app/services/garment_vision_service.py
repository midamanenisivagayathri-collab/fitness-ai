import logging
import os
from typing import Dict, Any, Optional

logger = logging.getLogger("fitsense_ai")

class GarmentVisionService:
    """
    Service responsible for loading YOLO11n and extracting bounding box
    measurements from garment images. Never fabricates physical cm measurements
    without a proper calibration reference.
    """
    def __init__(self, model_path: str = "app/trained_models/yolo11n.pt"):
        self.model = None
        self.model_path = model_path
        
        try:
            from ultralytics import YOLO
            if os.path.exists(self.model_path):
                self.model = YOLO(self.model_path)
                logger.info(f"GarmentVisionService initialized with {model_path}")
            else:
                logger.warning(f"YOLO model not found at {model_path}")
        except ImportError:
            logger.warning("ultralytics package not installed. YOLO inference will be disabled.")
        except Exception as e:
            logger.error(f"Failed to load YOLO model: {e}")

    def process_image(self, image_path: str) -> Dict[str, Any]:
        """
        Runs inference on the image. Returns bounding box and pixel dimensions.
        """
        if not self.model:
            return {
                "detected": False,
                "error": "Model unavailable",
                "measurement_status": "insufficient_data"
            }

        try:
            results = self.model(image_path)
            
            if len(results) > 0 and len(results[0].boxes) > 0:
                # Get the highest confidence detection
                boxes = results[0].boxes
                best_idx = boxes.conf.argmax().item()
                box = boxes[best_idx]
                
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                confidence = round(box.conf[0].item(), 2)
                cls_id = int(box.cls[0].item())
                class_name = self.model.names[cls_id]
                
                pixel_width = round(x2 - x1)
                pixel_height = round(y2 - y1)
                
                return {
                    "detected": True,
                    "object_type": class_name,
                    "confidence": confidence,
                    "pixel_width": pixel_width,
                    "pixel_height": pixel_height,
                    "bounding_box": {
                        "x1": round(x1, 1),
                        "y1": round(y1, 1),
                        "x2": round(x2, 1),
                        "y2": round(y2, 1)
                    },
                    "measurement_status": "requires_reference",
                    "physical_measurements_available": False
                }
            else:
                return {
                    "detected": False,
                    "error": "No objects detected",
                    "measurement_status": "requires_reference"
                }

        except Exception as e:
            logger.error(f"Error during YOLO inference: {e}")
            return {
                "detected": False,
                "error": str(e),
                "measurement_status": "insufficient_data"
            }

# Singleton instance
garment_vision_service = GarmentVisionService()
