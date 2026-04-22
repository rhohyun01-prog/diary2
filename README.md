시험전 마지막 정리 

*스티치 바이브 디자인
기존 틀을 어느 정도 잡아놓은 다음에 보통은 함




gemini-3.1-flash-lite-preview
gemini-2.5-flash-preview-09-2025
gemini-2.5-flash
gemini-2.5-flash-preview
==================================================
npx create-next-app@latest .


프롬프트:
이 사진을 바탕으로 사용자가 [일기작성칸]에 본인만의 일기를 완성하고 [ai일기분석]버튼을 누르면 gemini-3.1-flash-lite-preview에 접속하여 텍스트 분석을 실시한 후 [감성 이모지 영역]에서 하나의 이모지를 선택하여 강조하고 [ai감성분석영역]에 gemini가 감성을 분석한 내용을 텍스트로 나타내어 보여준다
아직 gemini에 연동하지않을 거야.

==========================================================='
npm install ai @ai-sdk/react @ai-sdk/google zod 
터미널에 설치하는데 엔터누르셈

https://aistudio.google.com/api-keys           ai키 사이트 주소


AIzaSyBhcs91NxfsArb0qZZnXA0EqBm5NnfLXOk  발급받은 키
=================================================================''

프롬프트:
발급받은 gemini api key  (AIzaSyBhcs91NxfsArb0qZZnXA0EqBm5NnfLXOk)를   GOOGLE_GENERATIVE_AI_API_KEY에 할당하고 .env.local 파일에 저장해줘.

gemini-3.1-flash-lite-preview 모델을 연동해서 일기에 대한 감성 이모지와 텍스트 감성 분석을 기능을 만들어줘.
--------ai가 알아서 버전을 낮추므로 확인 한번씩 해 줘야함-------------------------------

gemini-3.1-flash-lite-preview 모델로 설정해서 제작해줘
---------구글 시트-------------------------------------------------------------------------------
모든 사용자의 권환으로 바꾸고 거기에 있는 주소를 복사해!!

https://docs.google.com/spreadsheets/d/1LqA9sf5wQBarMnIWSM97fXT5RBY9kWjjofx0BrfkIAI/edit?usp=sharing
해당 구글 시트에는 datetime, diary,(finishtime등등) 필드가 구성되어 있어. 해당 링크의 구글 시트에 일기 작성 시간과 일기 내용을 저장하는 apps script를 만들어줘.

ai가 준 app script 복사한후 엡 스크립트에 붙여넣는다 새배포---> 웹앱, 모든 사용자------> URL복사

https://script.google.com/macros/s/AKfycbwlSWgwttpz5ekDBH31GXYpE-cLkcmguhiwo3ya_hw8SU0xPBjaocnqMyTOD-TMv3c2/exec
웹앱 URL을 NEXT_PUBLIC_APPS_SCRIPT_URL에 할당하고 .env.local 파일에 등록하고 적용해줘.


메인 화면 오른쪽 상단에 [일기 목록] 버튼을 만들고 이 버튼을 누르면 구글 시트에서 datatime 필드의 내용을 가져와서 나열하는 기능을 추가해줘. 일기 목록은 별도의 모달 화면을 띄워서 구성하고 날짜를 선택하면 날짜는 메인화면의 날짜 영역에, 해당 일기를 일기 작성 영역에 나타내줘.이러한 기능을 수행하는 apps script도 만들어줘.

보여준 스크립을 복사하고 구글 스트립에 붙여놓고 새배포후 URL을 안티그래비티에게 수정해달라고하고 .env.local을 안바꿔주실 내가 직접 교체한다