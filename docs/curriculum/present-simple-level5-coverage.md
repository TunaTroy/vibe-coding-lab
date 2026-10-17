# Present Simple Level 5 — coverage sau chỉnh sửa biên tập

**DỰ THẢO, CHỜ DUYỆT; CHƯA PUBLISH.** Ngày 2026-10-17. Phân bổ 4/12/24 vẫn là đề xuất; quota 1/3/6 có sẵn trong engine và không đổi. Không có quota nhãn đáp án mỗi lượt.

SHA-256 JSON hiện tại: `54c39bcf705538e5df00dcf37807c1d032a973a14099fe9ff8aef6d80368c14b`.

| Độ khó | Số câu | Mỗi lượt | Từ/đoạn | TRUE | FALSE | NOT GIVEN |
|---|---:|---:|---|---:|---:|---:|

| EASY | 4 | 1 | 12–17 | 2 | 1 | 1 |
| MEDIUM | 12 | 3 | 19–26 | 4 | 4 | 4 |
| HARD | 24 | 6 | 24–43 | 8 | 8 | 8 |

Đếm từ theo khoảng trắng, chỉ tính passage; không dùng số từ để phân loại độ khó. 40 mã và đoạn riêng biệt; giữ nguyên 14 TRUE / 13 FALSE / 13 NOT GIVEN vì không cần sửa key sau khi tự giải, không đổi key để cân bằng mẫu. Nhãn đáp án có thứ tự hiển thị cố định, còn thứ tự câu do sampler shuffle độc lập với key.

[Bản đọc đủ 40 câu](present-simple-level5-review.md), [25 bảng đối chiếu và đánh giá đủ 24 HARD](present-simple-level5-editorial-changes.md), [kết quả kiểm tra và evidence shuffle](../qa/present-simple-level5-editorial-revision-report.md). Tiêu chí EASY/MEDIUM/HARD và các trường hợp sát ranh giới nằm trong bảng đánh giá; chưa hiệu chuẩn với học sinh.

| Mã | Độ khó | Chủ đề | Kỹ năng đọc | Nhãn dự thảo |
|---|---|---|---|---|

| PS-L5-E01 | EASY | FOOD | AFFIRMATIVE | TRUE |
| PS-L5-E02 | EASY | ROUTINES | NEGATIVE | FALSE |
| PS-L5-E03 | EASY | HOME | MISSING_DETAIL | NOT_GIVEN |
| PS-L5-E04 | EASY | SCHOOL | TIME | TRUE |
| PS-L5-M01 | MEDIUM | SCHOOL | SUBJECT_TRACKING | TRUE |
| PS-L5-M02 | MEDIUM | HOBBIES | EXPLICIT_EXCLUSION | FALSE |
| PS-L5-M03 | MEDIUM | FAMILY | MISSING_WORKPLACE | NOT_GIVEN |
| PS-L5-M04 | MEDIUM | FOOD | NEGATIVE_PARAPHRASE | TRUE |
| PS-L5-M05 | MEDIUM | ROUTINES | EXPLICIT_NEGATIVE | FALSE |
| PS-L5-M06 | MEDIUM | HOBBIES | MISSING_DURATION | NOT_GIVEN |
| PS-L5-M07 | MEDIUM | FAMILY | FREQUENCY | TRUE |
| PS-L5-M08 | MEDIUM | SCHOOL | QUANTITY | FALSE |
| PS-L5-M09 | MEDIUM | DAILY_LIFE | MISSING_OWNER | NOT_GIVEN |
| PS-L5-M10 | MEDIUM | SCHOOL | BE_AND_LOCATION | TRUE |
| PS-L5-M11 | MEDIUM | HOME | SUBJECT_CONTRAST | FALSE |
| PS-L5-M12 | MEDIUM | HOBBIES | MISSING_PREFERENCE | NOT_GIVEN |
| PS-L5-H01 | HARD | SCHOOL | ALL_MEMBERS_AND_REVERSED_SCHEDULE | TRUE |
| PS-L5-H02 | HARD | HOME | ONLY_AND_SET_MEMBERSHIP | FALSE |
| PS-L5-H03 | HARD | SCHOOL | SEQUENCE_AND_MISSING_END_TIME | NOT_GIVEN |
| PS-L5-H04 | HARD | FAMILY | SEQUENCE_AND_SHARED_EVENT | TRUE |
| PS-L5-H05 | HARD | DAILY_LIFE | FREQUENCY_CONTRADICTION | FALSE |
| PS-L5-H06 | HARD | FOOD | UNIT_PRICE_VS_TOTAL | NOT_GIVEN |
| PS-L5-H07 | HARD | SCHOOL | ORDER_OF_MULTIPLE_ACTIONS | TRUE |
| PS-L5-H08 | HARD | FAMILY | CHANGED_LOCATION_UNCHANGED_ACTIVITY | FALSE |
| PS-L5-H09 | HARD | DAILY_LIFE | KNOWN_SUBSET_VS_ALL_CHECKED | NOT_GIVEN |
| PS-L5-H10 | HARD | SCHOOL | EXCEPTION_AND_ROLE_MAPPING | TRUE |
| PS-L5-H11 | HARD | DAILY_LIFE | TIME_AND_VISITOR_SCOPE | FALSE |
| PS-L5-H12 | HARD | SCHOOL | CAUSE_BOUND_TO_SUBJECT | NOT_GIVEN |
| PS-L5-H13 | HARD | FAMILY | ONLY_ROLE_AND_EXCLUSIVE_MEMBERS | TRUE |
| PS-L5-H14 | HARD | HOME | COMPOUND_SUBJECT_CONTRAST | FALSE |
| PS-L5-H15 | HARD | HOBBIES | PARTIAL_RESULTS_AND_TOTAL | NOT_GIVEN |
| PS-L5-H16 | HARD | DAILY_LIFE | SUBJECT_BY_DIRECTION_MAPPING | TRUE |
| PS-L5-H17 | HARD | SCHOOL | REVERSED_INCLUSION_AND_EXCEPTION | FALSE |
| PS-L5-H18 | HARD | HOBBIES | SHARED_EVENT_VS_PRACTICE_LOCATIONS | NOT_GIVEN |
| PS-L5-H19 | HARD | HOBBIES | NEGATION_SCOPE_AND_CONTEXT | TRUE |
| PS-L5-H20 | HARD | SCHOOL | SUBJECT_CLASS_AND_DAY | FALSE |
| PS-L5-H21 | HARD | DAILY_LIFE | PERSON_AND_PARTIAL_FREQUENCY | NOT_GIVEN |
| PS-L5-H22 | HARD | SCHOOL | SEQUENCE_AND_RESULTING_SCOPE | TRUE |
| PS-L5-H23 | HARD | FAMILY | FREQUENCY_EXCEPTION | FALSE |
| PS-L5-H24 | HARD | SCHOOL | BOTH_AND_DIFFERENT_REASONS | NOT_GIVEN |

Kiểm tra tự động của vòng này: schema strict hiện có, mã/tier/phân bổ, enum, passage riêng biệt, evidence trích nguyên văn, flags chưa duyệt, nội dung bản review khớp JSON, đối chiếu archive và bảo toàn code. Việc explanation có chữ tiếng Việt là kiểm tra cấu trúc; tính đúng/tự nhiên của lời giải được tự rà riêng. Không chạy lại toàn bộ regression hoặc gameplay cho văn bản mới.
