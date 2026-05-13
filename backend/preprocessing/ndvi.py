import numpy as np

def calculate_ndvi(nir, red):

    ndvi = (nir - red) / (nir + red + 1e-6)

    return ndvi