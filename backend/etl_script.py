
import sys
import json
import pandas as pd
import re
from datetime import datetime, timedelta

# --- Constants for Column Mapping ---
# Define expected input keys and their corresponding output database keys
# This makes it easier to manage changes in Excel/CSV column names
HOUSEHOLD_MAPPING = {
    'household_id': 'household_id',
    'ID': 'household_id', # Alternative ID key for lookup
    'Name_of_Household_head': 'Name_of_Household_head',
    'Sex': 'Sex',
    'vc': 'vc',
    'Household_size': 'Household_size',
    'Popular_name_of_Household_head': 'Popular_name_of_Household_head',
}

CI_MAPPING = {
    'ci_id': 'ci_id',
    'ID': 'ci_id',
    'Name': 'Name',
    'Type_of_CI': 'Type_of_CI',
    'Region': 'Region',
    'District': 'District',
    'Operational_area': 'Operational_area',
    'Community': 'Community',
    'Main_language': 'Main_language',
}

BENEFICIARY_MAPPING = {
    'beneficiary_id': 'beneficiary_id',
    'ID': 'beneficiary_id',
    'name': 'name',
    'full_name': 'name', # Alternative name key
    'sex': 'sex',
    'Gender': 'sex', # Alternative sex key
    'Age': 'Age',
    'Region': 'Region',
    'District': 'District',
    'community': 'community',
    'Gh_Card_Number': 'Gh_Card_Number',
    'Phone_number': 'phone_number',
    'email_address': 'email_address',
    'household_id': 'household_id',
    'agric':'agric',
    'nutrition':'nutrition',
    'Land_holding': 'Land_holding',
    'type_of_farmer': 'type_of_farmer',
    'health_facility': 'health_facility',
    'ci_id': 'ci_id',
    'CI ID': 'ci_id', # Alternative CI ID key
    'qr_code_path': 'qr_code_path',
}

TRAINING_MAPPING = {
    'training_session_id': 'training_session_id',
    'training_date': 'training_date',
    'module_name': 'module_name',
    'training_topic': 'training_topic',
    'trainer_name': 'trainer_name',
    'trainer_contact': 'trainer_contact',
    'Region': 'Region',
    'District': 'District',
    'Operational_area': 'Operational_area',
    'Community': 'Community',
}

ATTENDANCE_MAPPING = {
    'beneficiary_id': 'beneficiary_id',
    'training_session_id': 'training_session_id',
    'attendance_status': 'attendance_status',
    'signature_thumbprint': 'signature_thumbprint',
    'Gender': 'Gender', # Used for beneficiary creation from attendance
    'full_name': 'full_name', # Used for beneficiary creation from attendance
    'Age': 'Age', # Used for beneficiary creation from attendance
    'Phone': 'Phone', # Used for beneficiary creation from attendance
    'Household_id': 'Household_id', # Used for beneficiary creation from attendance
    'Education': 'Education', # Used for beneficiary creation from attendance
}

OTHER_PARTICIPANT_MAPPING = {
    'participant_id': 'participant_id', # Database column name is 'participant_id'
    'name': 'name',
    'sex': 'sex',
    'community': 'community',
    'organization': 'organization',  
    'position':'position',
    'telephone': 'telephone',
    'email': 'email',
}

LOCATION_MAPPING = {
    'location_id': 'location_id',
    'ID': 'location_id',
    'region': 'region',
    'district': 'district',
    'operational_area': 'operational_area',
    'community': 'community',
}

DISTRIBUTION_MAPPING = {
    'id': 'id',
    'ben_id':'ben_id',
    'name':'name',
    'region':'region',
    'district':'district',
    'community':'community',
    'ci':'ci',
    'sex':'sex',
    'phone_number':'phone_number',
    'items':'items',
    'qty':'qty',
    'date':'date'
}


# --- Helper Functions ---

def get_current_iso_datetime():
    """Returns the current UTC datetime in ISO format."""
    return datetime.utcnow().isoformat(timespec='seconds') + 'Z'

def get_id_as_string(record, keys_to_try, row_index=None, prefix="ROW", allow_fallback=True):
    """
    Helper function to get ID as string, handling potential empty/null values,
    with guaranteed unique fallback if allowed.
    """
    for key in keys_to_try:
        val = record.get(key)
        if val is not None and str(val).strip() != '':
            return str(val).strip()
    if allow_fallback and row_index is not None:
        return f"{prefix}_{row_index}_{datetime.now().strftime('%f')}"
    return None

def parse_age(age_value):
    """Parses age, handling non-numeric formats."""
    if age_value is None:
        return 0
    age_str = str(age_value).strip()
    if age_str.isdigit():
        return int(age_str)
    else:
        match = re.match(r'^\D*(\d+)', age_str)
        if match:
            return int(match.group(1))
    return 0

def parse_number(num_value):
    """Parses numbers, handling non-numeric formats (e.g., Land_holding)."""
    if num_value is None:
        return None
    try:
        return float(str(num_value).strip())
    except ValueError:
        return None

def parse_date(date_value):
    """Parses dates, including Excel serial dates and common string formats."""
    if date_value is None or str(date_value).strip() == '':
        return None
    date_str = str(date_value).strip()

    # Try to parse as Excel serial date (integer or float)
    try:
        float_val = float(date_str)
        if float_val > 0 and float_val == int(float_val):
            excel_epoch = datetime(1899, 12, 30)
            return (excel_epoch + timedelta(days=int(float_val))).strftime('%Y-%m-%d')
    except ValueError:
        pass

    # Try to parse as common date string formats
    for fmt in ('%Y-%m-%d', '%m/%d/%Y', '%d-%m-%Y', '%Y%m%d'):
        try:
            return datetime.strptime(date_str, fmt).strftime('%Y-%m-%d')
        except ValueError:
            pass
    sys.stderr.write(f"Warning: Could not parse date value '{date_value}'. Returning None.\n")
    return None

def apply_mapping(record, mapping):
    """Applies a column mapping to a single record."""
    transformed_record = {}
    for source_key, target_key in mapping.items():
        if record.get(source_key) is not None:
            transformed_record[target_key] = record.get(source_key)
    return transformed_record

# --- Main Transformation Logic ---

def transform_data(raw_input):
    sys.stderr.write("DEBUG (Python): transform_data function started.\n")

    # Use the correct key names as sent from Node.js (with _upload_data suffix)
    raw_training_data = raw_input.get('training_data', [])
    raw_participant_data = raw_input.get('participant_data', [])
    raw_household_upload_data = raw_input.get('household_upload_data', [])
    raw_community_institution_upload_data = raw_input.get('community_institution_upload_data', [])
    raw_beneficiary_upload_data = raw_input.get('beneficiary_upload_data', [])
    raw_other_participants_data = raw_input.get('other_participants_upload_data', []) # 
    raw_locations_data = raw_input.get('locations_upload_data', []) 
    raw_distribution_data = raw_input.get('distribution_data', [])

    sys.stderr.write(f"DEBUG (Python): Received input counts - Training: {len(raw_training_data)}, Participants: {len(raw_participant_data)}, Households: {len(raw_household_upload_data)}, CIs: {len(raw_community_institution_upload_data)}, Beneficiaries: {len(raw_beneficiary_upload_data)}, OtherParticipants: {len(raw_other_participants_data)}, Locations: {len(raw_locations_data)}, Distribution: {len(raw_distribution_data)}\n")

    training_sessions_dict = {}
    beneficiaries_dict = {}
    households_dict = {}
    community_institutions_dict = {}

    attendance_records = []
    other_participants_list = []
    locations_list = []
    distribution_list = []

    processed_attendance_keys = set()

    current_timestamp = get_current_iso_datetime()

    # --- Process Household Data from direct upload ---
    sys.stderr.write("DEBUG (Python): Starting Household processing.\n")
    for i, record in enumerate(raw_household_upload_data):
        try:
            household_id = get_id_as_string(record, ['household_id', 'ID'], i, "HH_GEN_ID")
            if not household_id:
                sys.stderr.write(f"Warning: Household record still missing a unique identifier after fallback for PK: {record}\n")
                continue

            processed_record = apply_mapping(record, HOUSEHOLD_MAPPING)

            household_sex = processed_record.get('Sex')
            if household_sex not in ['Male', 'Female']:
                processed_record['Sex'] = 'Male'

            processed_record['Household_size'] = int(processed_record.get('Household_size', 0))
            processed_record['created_at'] = current_timestamp
            processed_record['updated_at'] = current_timestamp
            households_dict[household_id] = processed_record
        except Exception as e:
            sys.stderr.write(f"Error processing household record: {record}. Error: {e}\n")
    sys.stderr.write(f"DEBUG (Python): Finished Household processing. Processed {len(households_dict)} unique households.\n")


    # --- Process Community Institution Data from direct upload ---
    sys.stderr.write("DEBUG (Python): Starting Community Institution processing.\n")
    for i, record in enumerate(raw_community_institution_upload_data):
        try:
            ci_id = get_id_as_string(record, ['ci_id', 'ID'], i, "CI_GEN_ID")
            if not ci_id:
                sys.stderr.write(f"Warning: Community Institution record still missing a unique identifier after fallback for PK: {record}\n")
                continue

            processed_record = apply_mapping(record, CI_MAPPING)
            processed_record['created_at'] = current_timestamp
            processed_record['updated_at'] = current_timestamp
            
            community_institutions_dict[ci_id] = processed_record
        except Exception as e:
            sys.stderr.write(f"Error processing CI record: {record}. Error: {e}\n")
    sys.stderr.write(f"DEBUG (Python): Finished Community Institution processing. Processed {len(community_institutions_dict)} unique CIs.\n")

    # --- Process Beneficiary Data from direct upload ---
    sys.stderr.write("DEBUG (Python): Starting Beneficiary direct upload processing.\n")
    for i, record in enumerate(raw_beneficiary_upload_data):
        try:
            beneficiary_id = get_id_as_string(record, ['beneficiary_id', 'ID'], i, "BEN_GEN_ID", allow_fallback=False)
            if not beneficiary_id:
                sys.stderr.write(f"Error: Beneficiary upload record missing required primary ID (beneficiary_id or ID). Skipping record from direct upload: {record}\n")
                continue

            processed_record = apply_mapping(record, BENEFICIARY_MAPPING)
            
            # if not processed_record.get('name') or not str(processed_record.get('name')).strip():
            #     sys.stderr.write(f"Warning: Skipping beneficiary record due to missing name: {record}\n")
            # continue
            if 'community' not in processed_record or not processed_record['community']:
                processed_record['community'] = 'Unknown'
        # --- END OF ADDITION ---
            
            beneficiary_sex = processed_record.get('sex')
            if beneficiary_sex not in ['Male', 'Female']:
                processed_record['sex'] = 'Male'

            processed_record['Age'] = parse_age(processed_record.get('Age'))
            processed_record['Land_holding'] = parse_number(processed_record.get('Land_holding'))
            
            processed_record['household_id'] = get_id_as_string(record, ['household_id'], i, "HH_FK", allow_fallback=True)
            processed_record['ci_id'] = get_id_as_string(record, ['ci_id', 'CI ID'], i, "CI_FK", allow_fallback=True)

            processed_record['original_kobo_ben_id'] = beneficiary_id
            processed_record['created_at'] = current_timestamp
            processed_record['updated_at'] = current_timestamp

            beneficiaries_dict[beneficiary_id] = processed_record
        except Exception as e:
            sys.stderr.write(f"Error processing beneficiary upload record: {record}. Error: {e}\n")
    sys.stderr.write(f"DEBUG (Python): Finished Beneficiary direct upload processing. Processed {len(beneficiaries_dict)} unique beneficiaries.\n")

    # --- Process Training Table Data (Kobo 'Data' Sheet/CSV) ---
    sys.stderr.write("DEBUG (Python): Starting Training Session processing.\n")
    for i, record in enumerate(raw_training_data):
        try:
            training_session_id = get_id_as_string(record, ['training_session_id'], i, "TRAIN_GEN_ID", allow_fallback=False)
            if not training_session_id:
                sys.stderr.write(f"Error: Training record missing required primary ID (training_session_id). Skipping record: {record}\n")
                continue

            processed_record = apply_mapping(record, TRAINING_MAPPING)

            processed_record['training_date'] = parse_date(processed_record.get('training_date'))
            
            module_name = processed_record.get('module_name')
            if module_name is None or str(module_name).strip() == '':
                processed_record['module_name'] = 'Unknown Module'
            else:
                processed_record['module_name'] = str(module_name).strip()

            processed_record['original_kobo_id'] = training_session_id
            processed_record['created_at'] = current_timestamp
            processed_record['updated_at'] = current_timestamp

            training_sessions_dict[training_session_id] = processed_record
        except Exception as e:
            sys.stderr.write(f"Error processing training session record: {record}. Error: {e}\n")
    sys.stderr.write(f"DEBUG (Python): Finished Training Session processing. Processed {len(training_sessions_dict)} unique sessions.\n")

    # --- Process Training Participants Table Data (Kobo 'Rooster' Sheet/CSV) ---
    sys.stderr.write("DEBUG (Python): Starting Participant processing (Attendance & Beneficiary updates).\n")
    for i, record in enumerate(raw_participant_data):
        try:
            kobo_ben_id_from_participant = get_id_as_string(record, ['beneficiary_id'], i, "BEN_PART_GEN_ID", allow_fallback=False)
            kobo_training_id_fk = get_id_as_string(record, ['training_session_id'], i, "TRAIN_FK_GEN_ID", allow_fallback=False)

            if not kobo_ben_id_from_participant or not kobo_training_id_fk:
                sys.stderr.write(f"Error: Participant record missing required 'beneficiary_id' or 'training_session_id'. Skipping record: {record}\n")
                continue

            if kobo_ben_id_from_participant not in beneficiaries_dict:
                beneficiary_record_from_participant = {
                    "beneficiary_id": kobo_ben_id_from_participant,
                    "name": record.get('full_name'),
                    "sex": record.get('Gender') if record.get('Gender') in ['Male', 'Female'] else 'Male',
                    "Age": parse_age(record.get('Age')),
                    "Region": record.get('Region') or 'Unknown',
                    "District": record.get('District') or 'Unknown',
                    "community": record.get('Community') or 'Unknown',
                    "Gh_Card_Number": record.get('Gh_Card_Number', None),
                    "phone_number": record.get('Phone', None),
                    "household_id": get_id_as_string(record, ['Household_id'], i, "HH_FK_PART", allow_fallback=True),
                    "agric": record.get('Agric') or 'Unknown',
                    "nutrition": record.get('Nutrition') or 'Unknown',
                    "category": record.get('Education', None),
                    "original_kobo_ben_id": kobo_ben_id_from_participant,
                    "created_at": current_timestamp,
                    "updated_at": current_timestamp,
                }
                beneficiaries_dict[kobo_ben_id_from_participant] = beneficiary_record_from_participant

            attendance_composite_key = (kobo_ben_id_from_participant, kobo_training_id_fk)
            if attendance_composite_key not in processed_attendance_keys:
                processed_attendance_keys.add(attendance_composite_key)
                attendance_records.append({
                    "original_kobo_ben_id": kobo_ben_id_from_participant,
                    "original_kobo_training_id": kobo_training_id_fk,
                    "attendance_status": record.get('attendance_status', 'Present'),
                    "signature_thumbprint": record.get('signature_thumbprint', None),
                    "created_at": current_timestamp,
                    "updated_at": current_timestamp, # Explicitly add updated_at for Attendance
                })
            else:
                sys.stderr.write(f"Duplicate attendance for ben_id {kobo_ben_id_from_participant} in training_id {kobo_training_id_fk} found and skipped.\n")
        except Exception as e:
            sys.stderr.write(f"Error processing participant record: {record}. Error: {e}\n")
    sys.stderr.write(f"DEBUG (Python): Finished Participant processing. Processed {len(attendance_records)} attendance records.\n")

    # --- Process Other Participants Data ---
    sys.stderr.write("DEBUG (Python): Starting Other Participants processing.\n")
    for i, record in enumerate(raw_other_participants_data):
        try:
            processed_record = apply_mapping(record, OTHER_PARTICIPANT_MAPPING)

            other_participant_id = get_id_as_string(processed_record, ['participant_id'], i, "OTHER_PART_GEN_ID", allow_fallback=True)
            if not other_participant_id:
                sys.stderr.write(f"Warning: Other Participant record still missing a unique identifier after fallback for PK: {record}\n")
                continue
            
            processed_record['participant_id'] = other_participant_id
            processed_record['sex'] = processed_record.get('sex') if processed_record.get('sex') in ['Male', 'Female'] else 'Male'
            processed_record['email'] = processed_record.get('email') or None
            processed_record['created_at'] = current_timestamp
            processed_record['updated_at'] = current_timestamp
            
            other_participants_list.append(processed_record)
        except Exception as e:
            sys.stderr.write(f"Error processing other participant record: {record}. Error: {e}\n")
    sys.stderr.write(f"DEBUG (Python): Finished Other Participants processing. Processed {len(other_participants_list)} other participants.\n")

    # --- Process Locations Data ---
    sys.stderr.write("DEBUG (Python): Starting Locations processing.\n")
    for i, record in enumerate(raw_locations_data):
        try:
            processed_record = apply_mapping(record, LOCATION_MAPPING)

            location_id = get_id_as_string(processed_record, ['location_id'], i, "LOC_GEN_ID", allow_fallback=True)
            if not location_id:
                sys.stderr.write(f"Warning: Location record still missing a unique identifier after fallback for PK: {record}\n")
                continue

            processed_record['location_id'] = location_id
            processed_record['created_at'] = current_timestamp
            processed_record['updated_at'] = current_timestamp
            
            locations_list.append(processed_record)
        except Exception as e:
            sys.stderr.write(f"Error processing location record: {record}. Error: {e}\n")
    sys.stderr.write(f"DEBUG (Python): Finished Locations processing. Processed {len(locations_list)} locations.\n")
    
    sys.stderr.write("DEBUG (Python): Starting Distribution processing.\n")
    for i, record in enumerate(raw_distribution_data):
        try:
            processed_record = apply_mapping(record, DISTRIBUTION_MAPPING)

            dis_id = get_id_as_string(processed_record, ['id'], i, "DIS_GEN_ID", allow_fallback=True)
            if not dis_id:
                sys.stderr.write(f"Warning: Distribution record still missing a unique identifier after fallback for PK: {record}\n")
                continue

            processed_record['id'] = dis_id
            processed_record['created_at'] = current_timestamp
            processed_record['updated_at'] = current_timestamp
            
            distribution_list.append(processed_record)
        except Exception as e:
            sys.stderr.write(f"Error processing distribution record: {record}. Error: {e}\n")
    sys.stderr.write(f"DEBUG (Python): Finished Distribution processing. Processed {len(distribution_list)} distributions.\n")
    output = {
        "training_sessions": list(training_sessions_dict.values()),
        "beneficiaries": list(beneficiaries_dict.values()),
        "attendance_records": attendance_records,
        "households": list(households_dict.values()),
        "community_institutions": list(community_institutions_dict.values()),
        "otherParticipants": other_participants_list,
        "locations": locations_list,
        "distribution": distribution_list
    }
    sys.stderr.write("DEBUG (Python): Transformation complete, returning output.\n")
    print(json.dumps(output))

if __name__ == "__main__":
    sys.stderr.write("DEBUG (Python): Script started.\n")
    raw_data_str = sys.stdin.read()
    try:
        sys.stderr.write("DEBUG (Python): Attempting JSON parse.\n")
        raw_input_data = json.loads(raw_data_str)
        sys.stderr.write("DEBUG (Python): JSON parse successful.\n")
        transform_data(raw_input_data)
    except json.JSONDecodeError as e:
        sys.stderr.write(f"JSON decoding error: {e}\n")
        sys.exit(1)
    except Exception as e:
        sys.stderr.write(f"An unexpected error occurred in main block: {e}\n")
        import traceback
        sys.stderr.write(f"Traceback: {traceback.format_exc()}\n")
        sys.exit(1)