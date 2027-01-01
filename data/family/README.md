# 오늘의 가정예배 자료

520이 만드는 달별 파일(`2027-01.json` 이름으로)을 이 폴더에 넣으면 /church/family 와 첫 화면 카드에 저절로 나온다.
날짜마다 `title`, `reading`(매일성경 본문), `passage.ref`·`passage.text`, `questions` 세 개(보기·생각하기·기대하기), `prayer.text`·`prayer.source` 가 `ko`/`en` 으로 들어 있다.

- `passage.text.ko` 가 비어 있으면 `data/krv.json`(개역개정)에서 장절대로 채운다.
- `passage.verses`(절마다 `verse`,`ko`,`en`)가 있으면 절 번호와 함께 보여 준다.
- `passage.text.en`(NKJV)이 비어 있으면 영어 화면에는 장절과 안내만 나온다.
