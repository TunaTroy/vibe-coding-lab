# Present Simple Level 5 — coverage

**DỰ THẢO, CHỜ DUYỆT.** Phân bổ ngân hàng 4/12/24 là đề xuất. Quota 1/3/6 có sẵn trong engine. Không có quota bắt buộc cho nhãn đáp án mỗi lượt.

SHA-256 JSON: `2cdd4ba0c711deec847d97427c44d2b00ed05dd83678e567578ec38c88947011`.

| Độ khó | Số câu | Mỗi lượt | Từ/đoạn | TRUE | FALSE | NOT GIVEN |
|---|---:|---:|---|---:|---:|---:|
| EASY | 4 | 1 | 12–17 | 2 | 1 | 1 |
| MEDIUM | 12 | 3 | 19–26 | 4 | 4 | 4 |
| HARD | 24 | 6 | 27–38 | 8 | 8 | 8 |

Đếm từ theo khoảng trắng, chỉ tính passage. 40 đoạn và mã riêng biệt; tổng nhãn 14 TRUE / 13 FALSE / 13 NOT GIVEN. Mỗi câu chỉ có một đáp án enum; không cần cơ chế accepted-alternatives. Shuffle là thứ tự câu trong attempt; ba nhãn có thứ tự hiển thị cố định và không dùng index.

Đề xuất độ khó: EASY đọc thông tin trực tiếp hoặc giờ đơn giản; MEDIUM theo dõi người/thời điểm, phủ định và chi tiết thiếu; HARD nối mệnh đề, xử lý each/all/only/usually, ngoại lệ và phân biệt việc được nêu với lý do/sở thích chưa được nêu. Phân loại chưa được hiệu chuẩn với học sinh.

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
| PS-L5-H01 | HARD | SCHOOL | QUANTIFIER_AND_SUBJECT | TRUE |
| PS-L5-H02 | HARD | HOME | PRONOUN_AND_NEGATIVE | FALSE |
| PS-L5-H03 | HARD | SCHOOL | MISSING_AGE | NOT_GIVEN |
| PS-L5-H04 | HARD | FAMILY | COMPOUND_SUBJECT | TRUE |
| PS-L5-H05 | HARD | DAILY_LIFE | FREQUENCY_CONTRADICTION | FALSE |
| PS-L5-H06 | HARD | FOOD | MISSING_PRICE | NOT_GIVEN |
| PS-L5-H07 | HARD | SCHOOL | CAUSE_AND_REFERENCE | TRUE |
| PS-L5-H08 | HARD | FAMILY | SUBJECT_AND_EXCLUSION | FALSE |
| PS-L5-H09 | HARD | DAILY_LIFE | MISSING_MATERIAL | NOT_GIVEN |
| PS-L5-H10 | HARD | SCHOOL | WHO_AND_SUBJECT | TRUE |
| PS-L5-H11 | HARD | DAILY_LIFE | TIME_AND_ONLY | FALSE |
| PS-L5-H12 | HARD | SCHOOL | MISSING_REASON | NOT_GIVEN |
| PS-L5-H13 | HARD | FAMILY | ONLY_AND_NEGATION | TRUE |
| PS-L5-H14 | HARD | HOME | COMPOUND_SUBJECT_CONTRAST | FALSE |
| PS-L5-H15 | HARD | HOBBIES | MISSING_RESULT | NOT_GIVEN |
| PS-L5-H16 | HARD | DAILY_LIFE | NEGATIVE_AND_ALTERNATIVE | TRUE |
| PS-L5-H17 | HARD | SCHOOL | QUANTITY_AND_EXPLICIT_SCOPE | FALSE |
| PS-L5-H18 | HARD | HOBBIES | MISSING_LOCATION | NOT_GIVEN |
| PS-L5-H19 | HARD | HOBBIES | FREQUENCY_AND_NEGATIVE | TRUE |
| PS-L5-H20 | HARD | SCHOOL | SCHEDULE_AND_NEGATION | FALSE |
| PS-L5-H21 | HARD | DAILY_LIFE | MISSING_FREQUENCY | NOT_GIVEN |
| PS-L5-H22 | HARD | SCHOOL | WHO_SUBJECT_AND_SEQUENCE | TRUE |
| PS-L5-H23 | HARD | FAMILY | FREQUENCY_EXCEPTION | FALSE |
| PS-L5-H24 | HARD | SCHOOL | MISSING_PREFERENCE_VS_ACTION | NOT_GIVEN |

Kiểm tra tự động: schema strict; 40 record; mã thứ tự/độ khó; passage không trùng; evidence trích nguyên văn từ passage; explanation có tiếng Việt; tất cả published=false/reviewedAt=null; unit tests kiểm tra snapshot/enum/grader. Những kiểm tra này không chứng minh ngữ nghĩa, tính tự nhiên hay độ khó. Rà từng câu và lý do nằm trong [bản đọc để duyệt](present-simple-level5-review.md).
