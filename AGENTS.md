# DAOL Visualizer

## Goal

중학교 3학년 학생이 C언어의 실행 흐름을 디버거처럼 따라가며 이해할 수 있는 웹 기반 시각화 서비스를 만든다. 반복문, 조건문, 변수 값, 출력 변화, 현재 실행 중인 코드 줄, 루프 회차를 한 화면에서 보여준다.

## Stack

- React
- Bun
- TanStack Router
- Tailwind CSS v4
- Pretendard for UI text
- D2Coding for source code, terminal, and monospace code UI

## Site Structure

- `/`: 프로젝트 목록. 각 프로젝트의 제목, 만든 날, 요약을 보여준다.
- `/proj/$slug/approach`: 문제 접근 방법을 단계적으로 시각화한다. 출력 규칙, 좌표화, 반복문 설계, 조건문 설계를 코드 작성 전 흐름으로 보여준다.
- `/proj/$slug`: C 소스코드 하나에 대응하는 실행 시각화 페이지.

## Project Workflow

새 진도를 나갈 때마다 C 코드와 선택적인 강조 포인트를 받아 새 프로젝트를 직접 만든다. 서비스의 공통 틀은 느슨하게 유지하고, 각 코드의 학습 목표에 맞춰 시각화와 인터랙션을 구체적으로 설계한다.

## Current Projects

- Title: 이중 for문으로 종이 테두리 출력
  Focus: 입력 `n`은 가로 칸 수, `m`은 세로 줄 수다. 바깥 for문의 `i`는 행, 안쪽 for문의 `j`는 열을 담당한다. 바깥 if로 위/아래 행과 내부 행을 나누고, 각 블록 안에서 `j==0 || j==n-1` 조건으로 모서리, 가로 테두리, 세로 테두리, 내부 공백을 구분한다.
- Title: 이중 for문으로 별 직사각형 출력
  Focus: 바깥 for문의 `i`는 세로 줄 수 `m`을 담당하고, 안쪽 for문의 `j`는 한 줄 안의 별 개수 `n`을 담당한다. 안쪽 for문이 끝난 뒤에만 `printf("\n")`을 실행해야 직사각형 줄 구조가 유지된다.
- Title: 이중 for문으로 별 삼각형 출력
  Focus: 입력 `n`은 전체 줄 수다. 바깥 for문의 `i`는 현재 줄 번호를 담당하고, 안쪽 for문의 `j`는 `0`부터 `i`까지 움직인다. `j<=i` 조건 때문에 첫 줄은 별 1개, 둘째 줄은 별 2개처럼 줄마다 별 개수가 하나씩 늘어난다.
