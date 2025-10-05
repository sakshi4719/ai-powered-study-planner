import unittest
from src.study_schedule.schedule_creator import create_study_schedule

class TestStudySchedule(unittest.TestCase):

    def test_create_study_schedule(self):
        # Sample input for the study schedule
        study_materials = [
            {"topic": "Math", "duration": 2},
            {"topic": "Science", "duration": 3},
            {"topic": "History", "duration": 1}
        ]
        total_time_available = 6
        
        expected_schedule = [
            {"topic": "Math", "time_allocated": 2},
            {"topic": "Science", "time_allocated": 3},
            {"topic": "History", "time_allocated": 1}
        ]
        
        schedule = create_study_schedule(study_materials, total_time_available)
        
        self.assertEqual(schedule, expected_schedule)

    def test_create_study_schedule_insufficient_time(self):
        study_materials = [
            {"topic": "Math", "duration": 2},
            {"topic": "Science", "duration": 3},
            {"topic": "History", "duration": 2}
        ]
        total_time_available = 4
        
        expected_schedule = [
            {"topic": "Math", "time_allocated": 2},
            {"topic": "Science", "time_allocated": 2}
        ]
        
        schedule = create_study_schedule(study_materials, total_time_available)
        
        self.assertEqual(schedule, expected_schedule)

    def test_create_study_schedule_no_materials(self):
        study_materials = []
        total_time_available = 5
        
        expected_schedule = []
        
        schedule = create_study_schedule(study_materials, total_time_available)
        
        self.assertEqual(schedule, expected_schedule)

if __name__ == '__main__':
    unittest.main()