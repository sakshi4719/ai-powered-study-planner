def generate_study_schedule(content, available_time):
    """
    Generates a study schedule based on the content to be covered and the time available for studying.

    Parameters:
    content (list): A list of topics or subjects to study.
    available_time (int): Total time available for studying in hours.

    Returns:
    dict: A schedule mapping each topic to the allocated study time.
    """
    schedule = {}
    time_per_topic = available_time / len(content)

    for topic in content:
        schedule[topic] = time_per_topic

    return schedule

def create_study_schedule(content, available_time):
    """
    Creates a study schedule and prints it in a user-friendly format.

    Parameters:
    content (list): A list of topics or subjects to study.
    available_time (int): Total time available for studying in hours.
    """
    schedule = generate_study_schedule(content, available_time)
    
    print("Study Schedule:")
    for topic, time in schedule.items():
        print(f"{topic}: {time:.2f} hours")