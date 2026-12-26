"""Wodle - Data Pipeline

Author: Chris Hinkson (@cmh02)

The Data Pipeline module coordinates the execution of loading, cleaning, and feature
engineering steps to produce a finalized dataset for machine learning models.
"""

# Library Imports
import logging

import pandas as pd

# Internal Modules
from engine.data.DataAugmenter import DataAugmenter
from engine.data.DataCleaner import DataCleaner
from engine.data.DataLoader import DataLoader
from engine.data.FeatureBuilder import FeatureBuilder
from engine.utils.logger import get_logger

# Configure a module-level logger since this is a static utility class
logger = get_logger(name="Pipeline", log_file="logs/wodle.log", level=logging.DEBUG)


class Pipeline:
    """Wodel Pipeline

    Provides a static interface to orchestrate the entire data preprocessing and
    feature engineering pipeline in a single step.
    """

    @staticmethod
    def run(
        filePath: str,
        biometricsFilePath: str = "data/renpho.csv",
        birthday: str | pd.Timestamp | None = None,
        current_age: float | None = None,
        workoutFormat: str = "strong",
    ) -> pd.DataFrame:
        """Run - Execute Data Pipeline

        Coordinates loading data from CSV, removing distance-based cardio exercises,
        building session-level features/lags, and removing any incomplete (NaN) records.
        Additionally, loads biometrics data and augments the workout dataset.

        Args:
            filePath: The path to the CSV file to load and process.
            biometricsFilePath: The path to the biometrics CSV file to load.
            birthday: The birthdate of the user.
            current_age: The current age of the user.
            workoutFormat: The workout CSV format ("strong" or "hevy").

        Returns:
            pd.DataFrame: The fully cleaned, engineered, and augmented DataFrame ready for model fitting.
        """
        logger.info(f"Starting data pipeline for: {filePath}")

        # Load Workout Data
        if workoutFormat == "strong":
            rawData = DataLoader.loadFromStrongCSV(filePath)
        elif workoutFormat == "hevy":
            rawData = DataLoader.loadFromHevyCSV(filePath)
        else:
            raise ValueError(f"Unsupported workout format: {workoutFormat}")

        # Normalize input ordering so downstream lag calculations and latest-row
        # lookups are independent of the source CSV's row order.
        rawData = rawData.sort_values(["Time", "Name", "Set Order"], kind="stable").reset_index(drop=True)

        # Clean Cardio/Distance
        strengthData = DataCleaner.removeAnyDistance(rawData)

        # Build Features (estimated 1RMs, lags, elapsed times, age)
        featuredData = FeatureBuilder.buildFeatures(strengthData, birthday, current_age)

        # Remove any rows with NaN values (e.g. initial lag NaNs)
        cleanedData = DataCleaner.removeAnyNaN(featuredData)

        # Load Biometrics Data
        biometricsData = DataLoader.loadFromRenphoCSV(biometricsFilePath)

        # Augment with Biometrics
        augmentedData = DataAugmenter.augment(cleanedData, biometricsData)

        # Remove any remaining NaN values resulting from augmentation (if any)
        finalData = DataCleaner.removeAnyNaN(augmentedData)
        finalData = finalData.sort_values(["Time", "Name", "Set Order"], kind="stable").reset_index(drop=True)

        logger.info(f"Data pipeline execution completed. Final row count: {len(finalData)}.")
        return finalData
