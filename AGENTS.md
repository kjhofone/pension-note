# 연금노트

연금노트의 GitHub 저장소는 항상 `kjhofone/pension-note`이다. 배포 전에 원격 대상이 https://github.com/kjhofone/pension-note.git 인지 확인한다. 권한 오류가 발생해도 다른 저장소로 배포하지 않는다.

연금노트를 GitHub에 배포할 때는 항상 `kjhofone` 계정을 사용한다. 푸시할 때마다 `git -c credential.username=kjhofone push origin main`처럼 계정을 명시한다. 인증이나 권한 오류가 발생해도 다른 계정으로 배포하지 않는다.

연금노트 코드를 수정한 작업은 사용자가 배포를 보류하라고 명시하지 않는 한 빌드와 관련 테스트를 마친 뒤 별도 요청 없이 GitHub main 브랜치에 배포한다. 이번 작업의 변경만 포함하고 GitHub Pages 반영을 확인한다. 검증이나 배포에 실패하면 원인을 해결하거나 남은 문제를 알린다.
