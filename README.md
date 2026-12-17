# ADK 부스 모바일 신청

[모바일 페이지](https://adk090612.github.io/DRBS_Booth/) · [iOS 설치 애니메이션](https://adk090612.github.io/DRBS_Booth/#ios) · [운영 안내](https://github.com/ADK090612/drhs_kiosk#readme)

휴대폰 브라우저에서 신청하고 내 순서와 입장권을 확인합니다. 연락처와 기기 알림은 선택 사항입니다. 같은 브라우저로 다시 열어야 신청을 확인할 수 있습니다. 취소·입장·종료가 확인되면 브라우저에 저장한 임의 번호와 화면의 QR을 지웁니다.

iOS에서 알림을 받으려면 **신청 전** Safari에서 홈 화면에 웹 앱으로 추가하세요. 홈 화면의 앱을 열고 신청 중에 기기 알림을 켜세요. 브라우저에서 입력한 내용이 설치 앱에 자동으로 옮겨지지는 않습니다.

화면은 index.html에 들어 있습니다. sw.js는 알림 수신과 알림 탭 처리를 담당합니다. manifest.webmanifest와 app.png는 홈 화면 설치에 사용합니다. 노래 목록은 키오스크 저장소의 db 폴더에서 선택한 반주기의 파일만 불러옵니다. 글꼴은 [Pretendard](Pretendard-OFL.txt)를 사용합니다.
