import { Fragment, useEffect, useMemo, useState } from 'react'
import {
  Link,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'

type Step = {
  line: number
  title: string
  detail: string
  n: number
  m: number
  i: number | null
  j: number | null
  k?: number | null
  output: string
  printed: string[][]
  currentCell?: { row: number; col: number; value: string }
  loopLabel: string
  condition: string
  branch: string
}

type ProjectKind = 'border' | 'stars' | 'starTriangle' | 'descendingStarTriangle'

type Project = {
  kind: ProjectKind
  title: string
  slug: string
  createdAt: string
  summary: string
  input: { n: number; m: number }
}

type ApproachStep = {
  title: string
  label: string
  question: string
  insight: string
  rule: string
  mode: 'target' | 'coords' | 'rows' | 'cols' | 'inside' | 'loop' | 'code'
}

const projects: Project[] = [
  {
    kind: 'border',
    title: '이중 for문으로 종이 테두리 출력',
    slug: 'paper-border-double-for',
    createdAt: '2026-05-31',
    summary: 'n은 가로, m은 세로를 뜻하며 i는 행, j는 열을 담당한다.',
    input: { n: 8, m: 5 },
  },
  {
    kind: 'stars',
    title: '이중 for문으로 별 직사각형 출력',
    slug: 'star-rectangle-double-for',
    createdAt: '2026-06-07',
    summary: '바깥 for문은 줄 수를 담당하고, 안쪽 for문은 한 줄 안의 별 개수를 담당한다.',
    input: { n: 7, m: 4 },
  },
  {
    kind: 'starTriangle',
    title: '이중 for문으로 별 삼각형 출력',
    slug: 'star-triangle-double-for',
    createdAt: '2026-06-07',
    summary: '바깥 for문의 i가 줄 번호를 정하고, 안쪽 for문의 j<=i 조건이 줄마다 별 개수를 하나씩 늘린다.',
    input: { n: 6, m: 6 },
  },
  {
    kind: 'descendingStarTriangle',
    title: '공백과 별로 오른쪽 정렬 감소 삼각형 출력',
    slug: 'right-aligned-descending-star-triangle',
    createdAt: '2026-06-07',
    summary: '첫 번째 안쪽 for문은 앞 공백을 늘리고, 두 번째 안쪽 for문은 별 개수를 줄여 오른쪽 정렬 삼각형을 만든다.',
    input: { n: 6, m: 6 },
  },
]

const codeLinesByKind: Record<ProjectKind, string[]> = {
  border: [
    '#include <stdio.h>',
    '',
    'int main(void)',
    '{',
    '\tint n, m;',
    '\tscanf("%d %d", &n, &m);',
    '\t',
    '\tfor(int i=0; i<m; i++)',
    '\t{',
    '\t\tfor(int j=0; j<n; j++)',
    '\t\t{',
    '\t\t\tif(i==0 || i==m-1)',
    '\t\t\t{',
    '\t\t\t\tif(j==0 || j==n-1) { printf("+"); }',
    '\t\t\t\telse { printf("-"); }',
    '\t\t\t}',
    '\t\t\telse',
    '\t\t\t{',
    '\t\t\t\tif(j==0 || j==n-1) { printf("|"); }',
    '\t\t\t\telse { printf(" "); }',
    '\t\t\t}',
    '\t\t}',
    '\t\tprintf("\\n");',
    '\t}',
    '\t',
    '\treturn 0;',
    '}',
  ],
  stars: [
    '#include <stdio.h>',
    '',
    'int main()',
    '{',
    '\tint n, m;',
    '\tscanf("%d %d", &n, &m);',
    '\t',
    '\tfor(int i=0; i<m; i++)',
    '\t{',
    '\t\tfor(int j=0; j<n; j++)',
    '\t\t{',
    '\t\t\tprintf("*");',
    '\t\t}',
    '\t\tprintf("\\n");',
    '\t}',
    '\t',
    '\treturn 0;',
    '}',
  ],
  starTriangle: [
    '#include <stdio.h>',
    '',
    'int main()',
    '{',
    '\tint n;',
    '\tint i, j;',
    '\tscanf("%d", &n);',
    '',
    '\tfor(i=0; i<n; i++) {',
    '\t\tfor(j=0; j<=i; j++) {',
    '\t\t\tprintf("*");',
    '\t\t}',
    '\t\tprintf("\\n");',
    '\t}',
    '',
    '\treturn 0;',
    '}',
  ],
  descendingStarTriangle: [
    '#include <stdio.h>',
    '',
    'int main(void)',
    '{',
    '\tint n;',
    '\tscanf("%d", &n);',
    '\tfor(int i = 0; i<n; i++)',
    '\t{',
    '\t    for(int j = 0; j<i; j++)',
    '\t    {',
    '\t        printf(" ");',
    '\t    }',
    '\t    for(int k = 0; k<n-i; k++)',
    '\t    {',
    '\t        printf("*");',
    '\t    }',
    '\t    printf("\\n");',
    '\t}',
    '\t',
    '}',
  ],
}

const approachStepsByKind: Record<ProjectKind, ApproachStep[]> = {
  border: [
    {
      title: '출력 모양을 먼저 확정한다',
      label: '문제 해석',
      question: '종이에 실제로 찍혀야 하는 문자는 몇 종류인가?',
      insight: '모서리는 +, 위/아래 테두리는 -, 왼쪽/오른쪽 테두리는 |, 내부는 공백이다.',
      rule: '문제를 바로 코드로 옮기기 전에 칸마다 어떤 문자가 들어가는지 표로 정리한다.',
      mode: 'target',
    },
    {
      title: '칸을 좌표로 본다',
      label: '좌표화',
      question: '현재 칸을 어떻게 정확히 가리킬 수 있을까?',
      insight: '행 번호를 i, 열 번호를 j로 두면 모든 칸을 (i, j) 하나로 표현할 수 있다.',
      rule: 'n은 가로 칸 수, m은 세로 줄 수다. i는 0부터 m-1까지 내려가고, j는 0부터 n-1까지 움직인다.',
      mode: 'coords',
    },
    {
      title: '위/아래 행 조건을 찾는다',
      label: '행 조건',
      question: '어떤 행이 위쪽 또는 아래쪽 테두리인가?',
      insight: '첫 번째 행 i==0과 마지막 행 i==m-1은 위/아래 테두리다.',
      rule: 'if(i==0 || i==m-1) 로 먼저 행의 종류를 나눈다.',
      mode: 'rows',
    },
    {
      title: '왼쪽/오른쪽 열 조건을 찾는다',
      label: '열 조건',
      question: '현재 행 안에서 어떤 열이 왼쪽 또는 오른쪽 테두리인가?',
      insight: '첫 번째 열 j==0과 마지막 열 j==n-1은 왼쪽/오른쪽 테두리다.',
      rule: '위/아래 행에서도, 내부 행에서도 j==0 || j==n-1 조건은 모서리나 세로선을 구분하는 기준이 된다.',
      mode: 'cols',
    },
    {
      title: '남은 칸은 내부 공백이다',
      label: '나머지',
      question: '테두리 조건에 걸리지 않는 칸은 무엇을 출력해야 할까?',
      insight: '위/아래 행도 아니고 왼쪽/오른쪽 열도 아니면 종이 내부이므로 공백을 출력한다.',
      rule: '마지막 else는 예외가 아니라, 앞 조건에서 제외된 모든 내부 칸이다.',
      mode: 'inside',
    },
    {
      title: '이중 for문으로 모든 칸을 방문한다',
      label: '반복 설계',
      question: '모든 행과 모든 열을 빠짐없이 검사하려면 반복문을 어떻게 배치할까?',
      insight: '바깥 for문은 행 i를 바꾸고, 안쪽 for문은 한 행 안에서 열 j를 바꾼다.',
      rule: 'for(int i=0; i<m; i++) 안에 for(int j=0; j<n; j++)를 넣는다.',
      mode: 'loop',
    },
    {
      title: '조건의 순서를 코드로 정한다',
      label: '코드 구성',
      question: '왜 행 조건을 먼저 나누고, 그 안에서 열 조건을 다시 확인할까?',
      insight: '위/아래 행에서는 열 끝이면 +, 아니면 -가 된다. 내부 행에서는 열 끝이면 |, 아니면 공백이 된다.',
      rule: '바깥 if는 행의 종류를 나누고, 안쪽 if는 그 행 안에서 열의 위치를 판단한다.',
      mode: 'code',
    },
  ],
  stars: [
    {
      title: '목표 출력은 별로 채운 직사각형이다',
      label: '문제 해석',
      question: 'n과 m이 주어졌을 때 화면에는 어떤 모양이 나와야 할까?',
      insight: '가로로 n개의 별을 찍은 줄을 m번 출력하면 n x m 크기의 직사각형이 된다.',
      rule: '이번 문제는 칸마다 조건을 나누지 않는다. 방문하는 모든 칸에 같은 문자 *를 출력한다.',
      mode: 'target',
    },
    {
      title: '한 줄과 한 칸을 좌표로 구분한다',
      label: '좌표화',
      question: '현재 몇 번째 줄, 몇 번째 칸을 처리 중인지 어떻게 표현할까?',
      insight: 'i는 현재 줄 번호, j는 현재 줄 안에서의 칸 번호다. 둘을 함께 보면 현재 위치가 명확해진다.',
      rule: 'i는 0부터 m-1까지, j는 0부터 n-1까지 증가한다.',
      mode: 'coords',
    },
    {
      title: '바깥 for문은 줄을 반복한다',
      label: '바깥 반복',
      question: '세로로 m줄을 만들려면 어떤 반복이 필요할까?',
      insight: '바깥 for문의 i가 한 번 증가할 때마다 새로운 줄 하나를 만들 준비를 한다.',
      rule: 'for(int i=0; i<m; i++)는 전체 출력에서 행의 개수를 결정한다.',
      mode: 'rows',
    },
    {
      title: '안쪽 for문은 한 줄 안의 별을 반복한다',
      label: '안쪽 반복',
      question: '한 줄에 n개의 별을 찍으려면 무엇을 반복해야 할까?',
      insight: '안쪽 for문의 j가 0부터 n-1까지 움직이며 같은 줄에 별을 n번 출력한다.',
      rule: 'for(int j=0; j<n; j++) 안에서 printf("*")를 실행하면 한 줄이 채워진다.',
      mode: 'cols',
    },
    {
      title: '안쪽 반복이 끝난 뒤 줄바꿈한다',
      label: '줄 전환',
      question: '별 n개를 찍은 뒤 다음 줄로 내려가려면 언제 줄바꿈해야 할까?',
      insight: '줄바꿈은 안쪽 for문 안이 아니라, 안쪽 for문이 끝난 뒤 한 번 실행해야 한다.',
      rule: 'printf("\\n")은 j 반복이 모두 끝난 뒤, 바깥 for문 블록 안에서 실행한다.',
      mode: 'inside',
    },
    {
      title: '두 반복문의 역할을 분리한다',
      label: '반복 설계',
      question: '왜 for문을 하나만 쓰지 않고 두 개를 겹쳐서 사용할까?',
      insight: '바깥 반복은 세로 방향, 안쪽 반복은 가로 방향을 담당한다. 두 방향이 합쳐져 직사각형이 된다.',
      rule: '바깥 for 한 번마다 안쪽 for가 n번 전부 실행된다는 점이 이중 for문의 핵심이다.',
      mode: 'loop',
    },
    {
      title: '코드 흐름을 실행 순서로 읽는다',
      label: '코드 구성',
      question: '실제로 코드는 어떤 순서로 반복될까?',
      insight: 'i=0일 때 j=0부터 n-1까지 모두 돈다. 그 다음 줄바꿈하고 i=1에서 다시 j=0부터 시작한다.',
      rule: '안쪽 반복이 끝나야 바깥 반복의 다음 회차로 넘어간다.',
      mode: 'code',
    },
  ],
  starTriangle: [
    {
      title: '목표 출력은 왼쪽 정렬 별 삼각형이다',
      label: '문제 해석',
      question: 'n이 주어졌을 때 각 줄에는 별이 몇 개씩 나와야 할까?',
      insight: '첫 줄은 1개, 둘째 줄은 2개처럼 줄 번호가 내려갈수록 별 개수가 하나씩 늘어난다.',
      rule: 'i번째 줄에는 별을 i+1개 출력한다. 0부터 시작하는 코드에서는 j가 0부터 i까지 움직이면 된다.',
      mode: 'target',
    },
    {
      title: '줄 번호 i와 칸 번호 j를 구분한다',
      label: '좌표화',
      question: '현재 줄과 그 줄 안의 몇 번째 별을 어떻게 표현할까?',
      insight: 'i는 현재 줄 번호, j는 현재 줄 안에서 출력 중인 별 번호다.',
      rule: 'i는 0부터 n-1까지 증가하고, 각 줄에서 j는 0부터 i까지 증가한다.',
      mode: 'coords',
    },
    {
      title: '바깥 for문은 n개의 줄을 만든다',
      label: '바깥 반복',
      question: '삼각형의 높이 n줄을 만들려면 어떤 반복이 필요할까?',
      insight: '바깥 for문의 i가 한 번 증가할 때마다 새 줄 하나를 출력한다.',
      rule: 'for(i=0; i<n; i++)는 전체 줄 수를 결정한다.',
      mode: 'rows',
    },
    {
      title: '안쪽 for문의 끝은 현재 줄 번호다',
      label: '안쪽 반복',
      question: '왜 안쪽 조건이 j<n이 아니라 j<=i일까?',
      insight: 'j<=i이면 i=0일 때 1번, i=1일 때 2번처럼 현재 줄 번호에 맞춰 반복 횟수가 늘어난다.',
      rule: 'for(j=0; j<=i; j++)는 현재 줄에 별을 i+1개 찍는다.',
      mode: 'cols',
    },
    {
      title: '줄마다 안쪽 반복 횟수가 달라진다',
      label: '증가 규칙',
      question: '직사각형과 다르게 왜 오른쪽 빈칸이 생길까?',
      insight: '삼각형은 모든 줄에 같은 개수를 찍지 않는다. j가 i를 넘어가는 칸은 출력하지 않는다.',
      rule: 'j<=i인 칸만 별이 되고, 그보다 오른쪽 칸은 코드가 방문하지 않는 영역이다.',
      mode: 'inside',
    },
    {
      title: '안쪽 반복이 끝나면 줄바꿈한다',
      label: '반복 설계',
      question: '각 줄의 별을 모두 찍은 뒤 다음 줄로 내려가려면 무엇이 필요할까?',
      insight: '안쪽 for문이 끝난 뒤 printf("\\n")을 실행해야 다음 i 줄이 새 줄에서 시작된다.',
      rule: '줄바꿈은 안쪽 for문 밖, 바깥 for문 안에 둔다.',
      mode: 'loop',
    },
    {
      title: 'j<=i가 삼각형의 핵심 조건이다',
      label: '코드 구성',
      question: '이 코드에서 삼각형 모양을 만드는 가장 중요한 한 줄은 어디일까?',
      insight: '바깥 반복은 높이를 만들고, 안쪽 반복의 j<=i 조건은 각 줄의 별 개수를 정한다.',
      rule: 'i가 커질수록 j의 마지막 값도 함께 커지므로 출력 폭이 1, 2, 3...으로 늘어난다.',
      mode: 'code',
    },
  ],
  descendingStarTriangle: [
    {
      title: '목표 출력은 오른쪽으로 밀리는 감소 삼각형이다',
      label: '문제 해석',
      question: 'n이 주어졌을 때 각 줄에는 공백과 별이 몇 개씩 나와야 할까?',
      insight: '첫 줄은 별 n개, 둘째 줄은 앞 공백 1개와 별 n-1개처럼 내려갈수록 공백은 늘고 별은 줄어든다.',
      rule: 'i를 0부터 세면 i번째 줄의 앞 공백은 i개, 별은 n-i개 출력한다.',
      mode: 'target',
    },
    {
      title: '출력 칸을 줄 번호와 칸 번호로 본다',
      label: '좌표화',
      question: '현재 줄에서 공백 영역과 별 영역을 어떻게 나눌 수 있을까?',
      insight: '한 줄 전체 폭은 n칸이다. 0부터 보는 칸 번호 col이 현재 줄 번호보다 작으면 공백, 나머지는 별이 된다.',
      rule: '실제 C 코드도 i=0부터 시작하므로 화면의 row 번호와 코드의 i 값이 그대로 맞는다.',
      mode: 'coords',
    },
    {
      title: '바깥 for문은 n개의 줄을 만든다',
      label: '바깥 반복',
      question: '왜 i가 0부터 n-1까지 움직일까?',
      insight: 'i는 현재 줄 번호다. i=0이면 공백 0개와 별 n개, i=1이면 공백 1개와 별 n-1개가 된다.',
      rule: 'for(int i = 0; i<n; i++)는 전체 출력 줄을 0번 줄부터 n-1번 줄까지 차례로 만든다.',
      mode: 'rows',
    },
    {
      title: '첫 번째 안쪽 for문은 앞 공백을 출력한다',
      label: '공백 반복',
      question: 'j가 0부터 i-1까지 증가하면 몇 번 반복될까?',
      insight: 'j는 공백을 몇 개 찍었는지 세는 변수다. i=3이라면 j=0,1,2로 세 번 움직이므로 앞 공백 3개가 출력된다.',
      rule: 'for(int j = 0; j<i; j++) 안의 printf(" ")는 현재 줄 앞쪽에 공백을 i개 붙인다.',
      mode: 'cols',
    },
    {
      title: '두 번째 안쪽 for문은 별을 출력한다',
      label: '별 반복',
      question: 'k가 0부터 n-i-1까지 증가하면 별은 몇 개 찍힐까?',
      insight: 'k는 별을 몇 개 찍었는지 세는 변수다. i가 커질수록 n-i가 작아져서 줄이 내려갈수록 별 개수가 하나씩 줄어든다.',
      rule: 'for(int k = 0; k<n-i; k++) 안의 printf("*")는 현재 줄에 별을 n-i개 출력한다.',
      mode: 'inside',
    },
    {
      title: '공백과 별을 모두 찍은 뒤 줄바꿈한다',
      label: '반복 설계',
      question: '줄바꿈은 두 안쪽 for문 중 어디에 있어야 할까?',
      insight: '공백을 먼저 찍고 별을 이어서 찍어야 한 줄이 완성된다. 줄바꿈은 두 안쪽 반복이 모두 끝난 뒤 한 번만 실행한다.',
      rule: 'printf("\\n")은 공백 반복과 별 반복 바깥, 바깥 for문 안쪽에 둔다.',
      mode: 'loop',
    },
    {
      title: '공백 증가와 별 감소가 동시에 일어난다',
      label: '코드 구성',
      question: '이 코드의 모양을 결정하는 두 계산식은 무엇일까?',
      insight: 'i는 공백 개수를 만들고, n-i는 별 개수를 만든다. 두 값을 더하면 매 줄 n칸으로 일정하다.',
      rule: '각 줄의 전체 폭은 i + (n-i) = n이다. 그래서 오른쪽 끝은 가지런하고 왼쪽은 계단처럼 밀린다.',
      mode: 'code',
    },
  ],
}

const speedOptions = [
  { label: '느림', ms: 1200 },
  { label: '보통', ms: 700 },
  { label: '빠름', ms: 350 },
]

function createEmptyGrid(m: number, n: number) {
  return Array.from({ length: m }, () => Array.from({ length: n }, () => ''))
}

function cloneGrid(grid: string[][]) {
  return grid.map((row) => [...row])
}

function charForCell(kind: ProjectKind, i: number, j: number, m: number, n: number) {
  if (kind === 'stars') return '*'
  if (kind === 'starTriangle') return j <= i ? '*' : ''
  if (kind === 'descendingStarTriangle') return j < i ? ' ' : '*'
  if ((i === 0 || i === m - 1) && (j === 0 || j === n - 1)) return '+'
  if (i === 0 || i === m - 1) return '-'
  if (j === 0 || j === n - 1) return '|'
  return ' '
}

function lineForCell(i: number, j: number, m: number, n: number) {
  if ((i === 0 || i === m - 1) && (j === 0 || j === n - 1)) return 14
  if (i === 0 || i === m - 1) return 15
  if (j === 0 || j === n - 1) return 19
  return 20
}

function branchForCell(i: number, j: number, m: number, n: number) {
  if ((i === 0 || i === m - 1) && (j === 0 || j === n - 1)) return '위/아래 행 블록: 열도 끝이므로 모서리'
  if (i === 0 || i === m - 1) return '위/아래 행 블록: 열은 내부이므로 가로선'
  if (j === 0 || j === n - 1) return '내부 행 블록: 열이 끝이므로 세로선'
  return '내부 행 블록: 열도 내부이므로 공백'
}

function conditionForCell(i: number, j: number, m: number, n: number) {
  if (i === 0 || i === m - 1) {
    return `i==0 || i==m-1 -> ${i}==0 || ${i}==${m - 1} 는 참`
  }

  if (j === 0 || j === n - 1) {
    return `j==0 || j==n-1 -> ${j}==0 || ${j}==${n - 1} 는 참`
  }

  return `테두리 조건이 모두 거짓이다. i=${i}, j=${j}는 내부 칸이다.`
}

function createSteps(project: Project): Step[] {
  if (project.kind === 'descendingStarTriangle') return createDescendingStarTriangleSteps(project.input.n)
  if (project.kind === 'starTriangle') return createStarTriangleSteps(project.input.n)
  if (project.kind === 'stars') return createStarSteps(project.input.n, project.input.m)
  return createBorderSteps(project.input.n, project.input.m)
}

function formatMockInput(project: Project) {
  return project.kind === 'starTriangle' || project.kind === 'descendingStarTriangle'
    ? `${project.input.n}`
    : `${project.input.n} ${project.input.m}`
}

function createBorderSteps(n: number, m: number): Step[] {
  const grid = createEmptyGrid(m, n)
  const steps: Step[] = []
  let output = ''

  const push = (step: Omit<Step, 'n' | 'm' | 'output' | 'printed'>) => {
    steps.push({
      ...step,
      n,
      m,
      output,
      printed: cloneGrid(grid),
    })
  }

  push({
    line: 6,
    title: '입력값 읽기',
    detail: `scanf가 mock input "${n} ${m}"을 읽어 n=${n}, m=${m}에 저장한다. n은 가로 칸 수, m은 세로 줄 수다.`,
    i: null,
    j: null,
    loopLabel: '반복문 시작 전',
    condition: '입력 형식: 가로 n, 세로 m',
    branch: 'mock input',
  })

  for (let i = 0; i < m; i += 1) {
    push({
      line: 8,
      title: '바깥 for문 조건 확인',
      detail: `i=${i}. 바깥 for문은 행을 하나씩 선택한다. 지금은 ${i + 1}번째 줄을 만들 차례다.`,
      i,
      j: null,
      loopLabel: `바깥 루프 ${i + 1}/${m}`,
      condition: `i < m -> ${i} < ${m} 는 참`,
      branch: '행 선택',
    })

    for (let j = 0; j < n; j += 1) {
      push({
        line: 10,
        title: '안쪽 for문 조건 확인',
        detail: `j=${j}. 안쪽 for문은 현재 행에서 열을 왼쪽부터 오른쪽으로 이동한다.`,
        i,
        j,
        loopLabel: `바깥 ${i + 1}/${m}, 안쪽 ${j + 1}/${n}`,
        condition: `j < n -> ${j} < ${n} 는 참`,
        branch: '열 선택',
      })

      push({
        line: 12,
        title: '현재 행이 위/아래 테두리인지 확인',
        detail: i === 0 || i === m - 1
          ? '첫 줄 또는 마지막 줄이므로 위/아래 행 블록으로 들어간다.'
          : '첫 줄도 마지막 줄도 아니므로 내부 행 블록으로 들어간다.',
        i,
        j,
        loopLabel: `바깥 ${i + 1}/${m}, 안쪽 ${j + 1}/${n}`,
        condition: `i==0 || i==m-1 -> ${i}==0 || ${i}==${m - 1}`,
        branch: i === 0 || i === m - 1 ? 'if 블록 진입' : 'else 블록 진입',
      })

      const value = charForCell('border', i, j, m, n)
      grid[i][j] = value
      output += value

      push({
        line: lineForCell(i, j, m, n),
        title: `"${value === ' ' ? '공백' : value}" 출력`,
        detail: `${i + 1}번째 행, ${j + 1}번째 열에 ${value === ' ' ? '내부 공백' : `"${value}"`}을 출력한다.`,
        i,
        j,
        currentCell: { row: i, col: j, value },
        loopLabel: `바깥 ${i + 1}/${m}, 안쪽 ${j + 1}/${n}`,
        condition: conditionForCell(i, j, m, n),
        branch: branchForCell(i, j, m, n),
      })
    }

    output += '\n'
    push({
      line: 23,
      title: '줄바꿈 출력',
      detail: `${i + 1}번째 행의 ${n}칸을 모두 출력했으므로 다음 줄로 넘어간다.`,
      i,
      j: n,
      loopLabel: `바깥 루프 ${i + 1}/${m} 마무리`,
      condition: `안쪽 루프 종료: j < n -> ${n} < ${n} 는 거짓`,
      branch: 'printf("\\n")',
    })
  }

  push({
    line: 26,
    title: '프로그램 종료',
    detail: `바깥 루프도 종료되었다. i < m -> ${m} < ${m} 는 거짓이므로 return 0을 실행한다.`,
    i: m,
    j: null,
    loopLabel: '모든 반복 종료',
    condition: `i < m -> ${m} < ${m} 는 거짓`,
    branch: 'return 0',
  })

  return steps
}

function createStarSteps(n: number, m: number): Step[] {
  const grid = createEmptyGrid(m, n)
  const steps: Step[] = []
  let output = ''

  const push = (step: Omit<Step, 'n' | 'm' | 'output' | 'printed'>) => {
    steps.push({
      ...step,
      n,
      m,
      output,
      printed: cloneGrid(grid),
    })
  }

  push({
    line: 6,
    title: '입력값 읽기',
    detail: `scanf가 mock input "${n} ${m}"을 읽어 n=${n}, m=${m}에 저장한다. n은 한 줄의 별 개수, m은 줄 수다.`,
    i: null,
    j: null,
    loopLabel: '반복문 시작 전',
    condition: '입력 형식: 가로 n, 세로 m',
    branch: 'mock input',
  })

  for (let i = 0; i < m; i += 1) {
    push({
      line: 8,
      title: '바깥 for문 조건 확인',
      detail: `i=${i}. 바깥 for문은 ${i + 1}번째 줄을 만들지 결정한다.`,
      i,
      j: null,
      loopLabel: `바깥 루프 ${i + 1}/${m}`,
      condition: `i < m -> ${i} < ${m} 는 참`,
      branch: '새 줄 시작',
    })

    for (let j = 0; j < n; j += 1) {
      push({
        line: 10,
        title: '안쪽 for문 조건 확인',
        detail: `j=${j}. 안쪽 for문은 현재 줄에서 ${j + 1}번째 별을 찍을지 결정한다.`,
        i,
        j,
        loopLabel: `바깥 ${i + 1}/${m}, 안쪽 ${j + 1}/${n}`,
        condition: `j < n -> ${j} < ${n} 는 참`,
        branch: '현재 줄에 별 추가',
      })

      grid[i][j] = '*'
      output += '*'

      push({
        line: 12,
        title: '"*" 출력',
        detail: `${i + 1}번째 줄의 ${j + 1}번째 칸에 별을 출력한다. 아직 줄바꿈은 하지 않는다.`,
        i,
        j,
        currentCell: { row: i, col: j, value: '*' },
        loopLabel: `바깥 ${i + 1}/${m}, 안쪽 ${j + 1}/${n}`,
        condition: `현재 위치: i=${i}, j=${j}`,
        branch: 'printf("*")',
      })
    }

    output += '\n'
    push({
      line: 14,
      title: '줄바꿈 출력',
      detail: `${i + 1}번째 줄에 별 ${n}개를 모두 찍었으므로 다음 줄로 이동한다.`,
      i,
      j: n,
      loopLabel: `바깥 루프 ${i + 1}/${m} 마무리`,
      condition: `안쪽 루프 종료: j < n -> ${n} < ${n} 는 거짓`,
      branch: 'printf("\\n")',
    })
  }

  push({
    line: 17,
    title: '프로그램 종료',
    detail: `바깥 for문이 ${m}줄을 모두 만들었다. i < m -> ${m} < ${m} 는 거짓이므로 return 0을 실행한다.`,
    i: m,
    j: null,
    loopLabel: '모든 반복 종료',
    condition: `i < m -> ${m} < ${m} 는 거짓`,
    branch: 'return 0',
  })

  return steps
}

function createStarTriangleSteps(n: number): Step[] {
  const m = n
  const grid = createEmptyGrid(m, n)
  const steps: Step[] = []
  let output = ''

  const push = (step: Omit<Step, 'n' | 'm' | 'output' | 'printed'>) => {
    steps.push({
      ...step,
      n,
      m,
      output,
      printed: cloneGrid(grid),
    })
  }

  push({
    line: 7,
    title: '입력값 읽기',
    detail: `scanf가 mock input "${n}"을 읽어 n=${n}에 저장한다. n은 삼각형의 전체 줄 수다.`,
    i: null,
    j: null,
    loopLabel: '반복문 시작 전',
    condition: '입력 형식: 줄 수 n',
    branch: 'mock input',
  })

  for (let i = 0; i < n; i += 1) {
    push({
      line: 9,
      title: '바깥 for문 조건 확인',
      detail: `i=${i}. 바깥 for문은 ${i + 1}번째 줄을 만들지 결정한다.`,
      i,
      j: null,
      loopLabel: `바깥 루프 ${i + 1}/${n}`,
      condition: `i < n -> ${i} < ${n} 는 참`,
      branch: '새 줄 시작',
    })

    for (let j = 0; j <= i; j += 1) {
      push({
        line: 10,
        title: '안쪽 for문 조건 확인',
        detail: `j=${j}. 현재 줄 i=${i}에서는 j가 0부터 ${i}까지 움직이므로 별을 ${i + 1}개 찍는다.`,
        i,
        j,
        loopLabel: `바깥 ${i + 1}/${n}, 안쪽 ${j + 1}/${i + 1}`,
        condition: `j <= i -> ${j} <= ${i} 는 참`,
        branch: '현재 줄에 별 추가',
      })

      grid[i][j] = '*'
      output += '*'

      push({
        line: 11,
        title: '"*" 출력',
        detail: `${i + 1}번째 줄의 ${j + 1}번째 칸에 별을 출력한다. j<=i 범위 안에 있는 칸이다.`,
        i,
        j,
        currentCell: { row: i, col: j, value: '*' },
        loopLabel: `바깥 ${i + 1}/${n}, 안쪽 ${j + 1}/${i + 1}`,
        condition: `현재 위치: i=${i}, j=${j}`,
        branch: 'printf("*")',
      })
    }

    output += '\n'
    push({
      line: 13,
      title: '줄바꿈 출력',
      detail: `${i + 1}번째 줄에 별 ${i + 1}개를 모두 찍었으므로 다음 줄로 이동한다.`,
      i,
      j: i + 1,
      loopLabel: `바깥 루프 ${i + 1}/${n} 마무리`,
      condition: `안쪽 루프 종료: j <= i -> ${i + 1} <= ${i} 는 거짓`,
      branch: 'printf("\\n")',
    })
  }

  push({
    line: 16,
    title: '프로그램 종료',
    detail: `바깥 for문이 ${n}줄을 모두 만들었다. i < n -> ${n} < ${n} 는 거짓이므로 return 0을 실행한다.`,
    i: n,
    j: null,
    loopLabel: '모든 반복 종료',
    condition: `i < n -> ${n} < ${n} 는 거짓`,
    branch: 'return 0',
  })

  return steps
}

function createDescendingStarTriangleSteps(n: number): Step[] {
  const m = n
  const grid = createEmptyGrid(m, n)
  const steps: Step[] = []
  let output = ''

  const push = (step: Omit<Step, 'n' | 'm' | 'output' | 'printed'>) => {
    steps.push({
      ...step,
      n,
      m,
      output,
      printed: cloneGrid(grid),
    })
  }

  push({
    line: 6,
    title: '입력값 읽기',
    detail: `scanf가 mock input "${n}"을 읽어 n=${n}에 저장한다. n은 전체 줄 수이면서 첫 줄의 별 개수다.`,
    i: null,
    j: null,
    k: null,
    loopLabel: '반복문 시작 전',
    condition: '입력 형식: 줄 수 n',
    branch: 'mock input',
  })

  for (let i = 0; i < n; i += 1) {
    const row = i
    const spaceCount = i
    const starCount = n - i

    push({
      line: 7,
      title: '바깥 for문 조건 확인',
      detail: `i=${i}. 바깥 for문은 ${i}번 줄을 만들지 결정한다. 이 줄은 공백 ${spaceCount}개 뒤에 별 ${starCount}개를 출력한다.`,
      i,
      j: null,
      k: null,
      loopLabel: `바깥 루프 ${i + 1}/${n}`,
      condition: `i < n -> ${i} < ${n} 는 참`,
      branch: '새 줄 시작',
    })

    for (let j = 0; j < i; j += 1) {
      const col = j

      push({
        line: 9,
        title: '공백 for문 조건 확인',
        detail: `j=${j}. 첫 번째 안쪽 for문은 현재 줄 앞쪽에 공백을 하나 더 찍을지 결정한다.`,
        i,
        j,
        k: null,
        loopLabel: `공백 루프 ${col + 1}/${spaceCount}`,
        condition: `j < i -> ${j} < ${i} 는 참`,
        branch: '앞 공백 추가',
      })

      grid[row][col] = ' '
      output += ' '

      push({
        line: 11,
        title: '"공백" 출력',
        detail: `${i}번 줄의 앞쪽 ${col + 1}번째 칸에 공백을 출력한다. 그래서 별이 오른쪽으로 한 칸씩 밀린다.`,
        i,
        j,
        k: null,
        currentCell: { row, col, value: ' ' },
        loopLabel: `공백 루프 ${col + 1}/${spaceCount}`,
        condition: `현재 위치: i=${i}, j=${j}`,
        branch: 'printf(" ")',
      })
    }

    push({
      line: 13,
      title: '별 for문으로 이동',
      detail: `공백 ${spaceCount}개를 모두 찍었다. 이제 두 번째 안쪽 for문으로 별 ${starCount}개를 이어서 출력한다.`,
      i,
      j: i,
      k: null,
      loopLabel: spaceCount === 0 ? '공백 없이 별 시작' : '공백 루프 종료',
      condition: `공백 루프 종료: j < i -> ${i} < ${i} 는 거짓`,
      branch: '별 반복 준비',
    })

    for (let k = 0; k < n - i; k += 1) {
      const col = spaceCount + k
      const printedStars = k + 1

      push({
        line: 13,
        title: '별 for문 조건 확인',
        detail: `k=${k}. 두 번째 안쪽 for문은 현재 줄에 ${printedStars}번째 별을 찍을지 결정한다.`,
        i,
        j: i,
        k,
        loopLabel: `별 루프 ${printedStars}/${starCount}`,
        condition: `k < n-i -> ${k} < ${starCount} 는 참`,
        branch: '별 추가',
      })

      grid[row][col] = '*'
      output += '*'

      push({
        line: 15,
        title: '"*" 출력',
        detail: `${i}번 줄의 ${col + 1}번째 칸에 별을 출력한다. 이 줄의 별은 모두 오른쪽 끝까지 이어진다.`,
        i,
        j: i,
        k,
        currentCell: { row, col, value: '*' },
        loopLabel: `별 루프 ${printedStars}/${starCount}`,
        condition: `현재 위치: i=${i}, k=${k}`,
        branch: 'printf("*")',
      })
    }

    output += '\n'
    push({
      line: 17,
      title: '줄바꿈 출력',
      detail: `${i}번 줄의 공백 ${spaceCount}개와 별 ${starCount}개를 모두 찍었으므로 다음 줄로 이동한다.`,
      i,
      j: i,
      k: starCount,
      loopLabel: `바깥 루프 ${i + 1}/${n} 마무리`,
      condition: `별 루프 종료: k < n-i -> ${starCount} < ${starCount} 는 거짓`,
      branch: 'printf("\\n")',
    })
  }

  push({
    line: 20,
    title: '프로그램 종료',
    detail: `바깥 for문이 ${n}줄을 모두 만들었다. i < n -> ${n} < ${n} 는 거짓이므로 프로그램이 종료된다.`,
    i: n,
    j: null,
    k: null,
    loopLabel: '모든 반복 종료',
    condition: `i < n -> ${n} < ${n} 는 거짓`,
    branch: 'main 종료',
  })

  return steps
}

const rootRoute = createRootRoute({
  component: () => <Outlet />,
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: ProjectList,
})

const projectApproachRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/proj/$slug/approach',
  component: ProjectApproachRoute,
})

const projectRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/proj/$slug',
  component: ProjectRoute,
})

const routeTree = rootRoute.addChildren([indexRoute, projectApproachRoute, projectRoute])
const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

function App() {
  return <RouterProvider router={router} />
}

function ProjectList() {
  return (
    <main className="min-h-screen bg-[#f6f7f9] text-slate-950">
      <section className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 py-8 sm:px-8">
        <header className="flex flex-col gap-3 border-b border-slate-200 pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-teal-700">C 실행 시각화</p>
            <h1 className="mt-2 text-3xl font-bold tracking-normal sm:text-4xl">프로젝트 목록</h1>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-600">
            C 소스코드 하나를 하나의 디버거 화면으로 구성합니다. 다음 진도마다 코드와 강조할 개념을 기준으로 새 프로젝트를 추가합니다.
          </p>
        </header>

        <div className="grid gap-4 py-8 md:grid-cols-2">
          {projects.map((project) => (
            <article
              key={project.slug}
              className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold tracking-normal text-slate-950">{project.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{project.summary}</p>
                </div>
                <span className="rounded-md bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  {project.createdAt}
                </span>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
                <span className="font-medium text-slate-500">mock input: {formatMockInput(project)}</span>
                <div className="flex gap-2">
                  <Link
                    to="/proj/$slug/approach"
                    params={{ slug: project.slug }}
                    className="rounded-md border border-teal-200 px-3 py-1.5 font-semibold text-teal-700 hover:bg-teal-50"
                  >
                    접근 방법
                  </Link>
                  <Link
                    to="/proj/$slug"
                    params={{ slug: project.slug }}
                    className="rounded-md bg-slate-950 px-3 py-1.5 font-semibold text-white hover:bg-slate-800"
                  >
                    실행 보기
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

function ProjectRoute() {
  const { slug } = projectRoute.useParams()
  const project = projects.find((item) => item.slug === slug)

  if (!project) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f6f7f9] px-5 text-slate-950">
        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold">프로젝트를 찾을 수 없습니다</h1>
          <p className="mt-2 text-sm text-slate-600">목록에서 다시 선택해 주세요.</p>
          <Link to="/" className="mt-5 inline-flex rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white">
            목록으로 이동
          </Link>
        </section>
      </main>
    )
  }

  return <ProjectDebugger project={project} />
}

function ProjectApproachRoute() {
  const { slug } = projectApproachRoute.useParams()
  const project = projects.find((item) => item.slug === slug)

  if (!project) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f6f7f9] px-5 text-slate-950">
        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold">프로젝트를 찾을 수 없습니다</h1>
          <p className="mt-2 text-sm text-slate-600">목록에서 다시 선택해 주세요.</p>
          <Link to="/" className="mt-5 inline-flex rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white">
            목록으로 이동
          </Link>
        </section>
      </main>
    )
  }

  return <ProjectApproach project={project} />
}

function ProjectApproach({ project }: { project: Project }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const approachSteps = approachStepsByKind[project.kind]
  const activeStep = approachSteps[activeIndex]
  const progress = Math.round(((activeIndex + 1) / approachSteps.length) * 100)

  const previous = () => setActiveIndex((current) => Math.max(0, current - 1))
  const next = () => setActiveIndex((current) => Math.min(approachSteps.length - 1, current + 1))

  return (
    <main className="min-h-screen bg-[#eef2f5] text-slate-950">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-4 px-4 py-4 lg:px-6">
        <header className="rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap gap-3 text-sm font-semibold">
                <Link to="/" className="text-teal-700 hover:text-teal-800">프로젝트 목록</Link>
                <Link
                  to="/proj/$slug"
                  params={{ slug: project.slug }}
                  className="text-slate-500 hover:text-slate-800"
                >
                  실행 화면
                </Link>
              </div>
              <p className="mt-3 text-sm font-semibold text-teal-700">문제 접근 시각화</p>
              <h1 className="mt-1 text-2xl font-bold tracking-normal sm:text-3xl">{project.title}</h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                완성 코드를 보기 전에, 출력 규칙을 좌표와 조건으로 바꾸는 과정을 단계별로 확인합니다.
              </p>
            </div>
            <div className="min-w-52 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold text-slate-500">접근 진행률</p>
              <p className="mt-1 text-2xl font-bold">{progress}%</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-teal-500 transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-4 xl:grid-cols-[320px_1fr]">
          <ApproachTimeline steps={approachSteps} activeIndex={activeIndex} onSelect={setActiveIndex} />

          <div className="grid gap-4">
            <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <p className="text-sm font-bold text-teal-700">{activeStep.label}</p>
                  <h2 className="mt-1 text-2xl font-bold tracking-normal">{activeStep.title}</h2>
                  <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">{activeStep.question}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button className="tool-button-secondary" type="button" onClick={previous}>이전</button>
                  <button className="tool-button" type="button" onClick={next}>다음</button>
                </div>
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
                <ApproachGrid step={activeStep} kind={project.kind} n={project.input.n} m={project.input.m} />
                <ApproachExplanation step={activeStep} kind={project.kind} n={project.input.n} m={project.input.m} />
              </div>
            </section>

            <ApproachBlueprint step={activeStep} kind={project.kind} />
          </div>
        </section>
      </div>
    </main>
  )
}

function ApproachTimeline({
  steps,
  activeIndex,
  onSelect,
}: {
  steps: ApproachStep[]
  activeIndex: number
  onSelect: (index: number) => void
}) {
  return (
    <aside className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-bold text-slate-950">풀이 흐름</h2>
      <div className="mt-4 grid gap-2">
        {steps.map((step, index) => (
          <button
            key={step.title}
            type="button"
            onClick={() => onSelect(index)}
            className={`rounded-lg border p-3 text-left transition ${
              activeIndex === index
                ? 'border-teal-300 bg-teal-50 shadow-sm'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <span className="text-xs font-bold text-slate-500">STEP {index + 1}</span>
            <span className="mt-1 block font-semibold text-slate-950">{step.title}</span>
          </button>
        ))}
      </div>
    </aside>
  )
}

function ApproachGrid({ step, kind, n, m }: { step: ApproachStep; kind: ProjectKind; n: number; m: number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-950">예시 종이: {n} x {m}</h3>
        <span className="rounded-md bg-white px-2 py-1 text-xs font-semibold text-slate-500">
          input {kind === 'starTriangle' || kind === 'descendingStarTriangle' ? n : `${n} ${m}`}
        </span>
      </div>
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: `2rem repeat(${n}, minmax(1.6rem, 1fr))` }}
      >
        <div />
        {Array.from({ length: n }, (_, col) => (
          <div key={`approach-col-${col}`} className="grid h-7 place-items-center text-xs font-semibold text-slate-500">
            {col}
          </div>
        ))}
        {Array.from({ length: m }, (_, row) => (
          <Fragment key={`approach-row-${row}`}>
            <div className="grid h-9 place-items-center text-xs font-semibold text-slate-500">{row}</div>
            {Array.from({ length: n }, (_, col) => {
              const value = charForCell(kind, row, col, m, n)
              const state = getApproachCellState(kind, step.mode, row, col, m, n)
              return (
                <div
                  key={`approach-cell-${row}-${col}`}
                  className={`grid h-9 min-w-8 place-items-center rounded-md border font-mono text-sm font-bold transition ${state}`}
                >
                  {value === ' ' ? '·' : value}
                </div>
              )
            })}
          </Fragment>
        ))}
      </div>
    </div>
  )
}

function getApproachCellState(kind: ProjectKind, mode: ApproachStep['mode'], i: number, j: number, m: number, n: number) {
  if (kind === 'descendingStarTriangle') {
    const isSpace = j < i
    const isStar = j >= i

    if (mode === 'target') {
      return isStar
        ? 'border-teal-400 bg-teal-100 text-teal-950'
        : 'border-dashed border-slate-300 bg-slate-100 text-slate-400'
    }
    if (mode === 'coords') {
      return i === 2 && j === 3
        ? 'current-cell border-teal-500 bg-teal-100 text-teal-950'
        : isStar
          ? 'border-slate-200 bg-white text-slate-500'
          : 'border-dashed border-slate-200 bg-white text-slate-300'
    }
    if (mode === 'rows') {
      return i === 3
        ? 'border-sky-400 bg-sky-100 text-sky-950'
        : isStar
          ? 'border-slate-200 bg-white text-slate-400'
          : 'border-dashed border-slate-200 bg-white text-slate-300'
    }
    if (mode === 'cols') {
      if (i === 3 && isSpace) {
        return j === 2
          ? 'current-cell border-teal-500 bg-teal-100 text-teal-950'
          : 'border-amber-300 bg-amber-50 text-amber-900'
      }
      return isStar
        ? 'border-slate-200 bg-white text-slate-400'
        : 'border-dashed border-slate-200 bg-white text-slate-300'
    }
    if (mode === 'inside') {
      if (i === 3 && isStar) {
        return j === 3
          ? 'current-cell border-teal-500 bg-teal-100 text-teal-950'
          : 'border-teal-200 bg-teal-50 text-teal-800'
      }
      return isStar
        ? 'border-slate-200 bg-white text-slate-400'
        : 'border-dashed border-slate-200 bg-white text-slate-300'
    }
    if (mode === 'loop') {
      return i === 3
        ? isStar
          ? 'border-teal-200 bg-teal-50 text-teal-800'
          : 'border-amber-200 bg-amber-50 text-amber-900'
        : isStar
          ? 'border-slate-200 bg-white text-slate-400'
          : 'border-dashed border-slate-200 bg-white text-slate-300'
    }
    return isStar
      ? 'border-teal-300 bg-teal-50 text-teal-900'
      : 'border-dashed border-slate-300 bg-slate-100 text-slate-400'
  }

  if (kind === 'starTriangle') {
    const isPrinted = j <= i

    if (mode === 'target') {
      return isPrinted
        ? 'border-teal-400 bg-teal-100 text-teal-950'
        : 'border-dashed border-slate-200 bg-white text-slate-300'
    }
    if (mode === 'coords') {
      return i === 2 && j === 1
        ? 'current-cell border-teal-500 bg-teal-100 text-teal-950'
        : isPrinted
          ? 'border-slate-200 bg-white text-slate-500'
          : 'border-dashed border-slate-200 bg-white text-slate-300'
    }
    if (mode === 'rows') {
      return i === 3
        ? 'border-sky-400 bg-sky-100 text-sky-950'
        : isPrinted
          ? 'border-slate-200 bg-white text-slate-400'
          : 'border-dashed border-slate-200 bg-white text-slate-300'
    }
    if (mode === 'cols') {
      if (i === 3 && isPrinted) {
        return j === 3
          ? 'current-cell border-teal-500 bg-teal-100 text-teal-950'
          : 'border-amber-300 bg-amber-50 text-amber-900'
      }
      return isPrinted
        ? 'border-slate-200 bg-white text-slate-400'
        : 'border-dashed border-slate-200 bg-white text-slate-300'
    }
    if (mode === 'inside') {
      return isPrinted
        ? 'border-teal-200 bg-teal-50 text-teal-800'
        : 'border-dashed border-slate-300 bg-slate-100 text-slate-400'
    }
    if (mode === 'loop') {
      return i === 3 && isPrinted
        ? j === 3
          ? 'current-cell border-teal-500 bg-teal-100 text-teal-950'
          : 'border-teal-200 bg-teal-50 text-teal-800'
        : isPrinted
          ? 'border-slate-200 bg-white text-slate-400'
          : 'border-dashed border-slate-200 bg-white text-slate-300'
    }
    return isPrinted
      ? 'border-teal-300 bg-teal-50 text-teal-900'
      : 'border-dashed border-slate-200 bg-white text-slate-300'
  }

  if (kind === 'stars') {
    if (mode === 'target') return 'border-teal-400 bg-teal-100 text-teal-950'
    if (mode === 'coords') {
      return i === 1 && j === 2
        ? 'current-cell border-teal-500 bg-teal-100 text-teal-950'
        : 'border-slate-200 bg-white text-slate-500'
    }
    if (mode === 'rows') {
      return i === 1
        ? 'border-sky-400 bg-sky-100 text-sky-950'
        : 'border-slate-200 bg-white text-slate-400'
    }
    if (mode === 'cols') {
      return i === 1
        ? j === 3
          ? 'current-cell border-teal-500 bg-teal-100 text-teal-950'
          : 'border-amber-300 bg-amber-50 text-amber-900'
        : 'border-slate-200 bg-white text-slate-400'
    }
    if (mode === 'inside') {
      return i === 1
        ? 'border-slate-400 bg-slate-200 text-slate-800'
        : i === 2
          ? 'border-dashed border-teal-300 bg-teal-50 text-teal-800'
          : 'border-slate-200 bg-white text-slate-400'
    }
    if (mode === 'loop') {
      return i === 1
        ? j === 3
          ? 'current-cell border-teal-500 bg-teal-100 text-teal-950'
          : 'border-teal-200 bg-teal-50 text-teal-800'
        : 'border-slate-200 bg-white text-slate-400'
    }
    return i <= 1
      ? 'border-teal-300 bg-teal-50 text-teal-900'
      : 'border-slate-200 bg-white text-slate-400'
  }

  const isCorner = (i === 0 || i === m - 1) && (j === 0 || j === n - 1)
  const isHorizontal = (i === 0 || i === m - 1) && !isCorner
  const isVertical = (j === 0 || j === n - 1) && !isCorner
  const isInside = i > 0 && i < m - 1 && j > 0 && j < n - 1

  if (mode === 'target') {
    if (isCorner) return 'border-teal-500 bg-teal-100 text-teal-950'
    if (isHorizontal) return 'border-sky-400 bg-sky-100 text-sky-950'
    if (isVertical) return 'border-amber-400 bg-amber-100 text-amber-950'
    return 'border-slate-200 bg-white text-slate-400'
  }

  if (mode === 'coords') {
    return i === 2 && j === 3
      ? 'current-cell border-teal-500 bg-teal-100 text-teal-950'
      : 'border-slate-200 bg-white text-slate-500'
  }

  if (mode === 'rows') {
    return i === 0 || i === m - 1
      ? 'border-sky-400 bg-sky-100 text-sky-950'
      : 'border-slate-200 bg-white text-slate-400'
  }

  if (mode === 'cols') {
    return j === 0 || j === n - 1
      ? 'border-amber-400 bg-amber-100 text-amber-950'
      : 'border-slate-200 bg-white text-slate-400'
  }

  if (mode === 'inside') {
    return isInside
      ? 'border-slate-400 bg-slate-200 text-slate-700'
      : 'border-slate-200 bg-white text-slate-400'
  }

  if (mode === 'loop') {
    return i === 2
      ? j === 3
        ? 'current-cell border-teal-500 bg-teal-100 text-teal-950'
        : 'border-teal-200 bg-teal-50 text-teal-800'
      : 'border-slate-200 bg-white text-slate-400'
  }

  if (isCorner) return 'border-teal-500 bg-teal-100 text-teal-950'
  if (isHorizontal) return 'border-sky-400 bg-sky-100 text-sky-950'
  if (isVertical) return 'border-amber-400 bg-amber-100 text-amber-950'
  return 'border-slate-300 bg-slate-100 text-slate-600'
}

function ApproachExplanation({ step, kind, n, m }: { step: ApproachStep; kind: ProjectKind; n: number; m: number }) {
  return (
    <div className="grid gap-3">
      <div className="speech-bubble">
        <p className="text-xs font-bold uppercase tracking-wide text-teal-700">핵심 관찰</p>
        <p className="mt-2 text-sm leading-6 text-slate-700">{step.insight}</p>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-bold text-slate-950">규칙으로 바꾸기</h3>
        <p className="mt-2 text-sm leading-6 text-slate-600">{step.rule}</p>
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-md border border-slate-200 bg-white p-3">
          <p className="font-mono text-xs font-bold text-slate-500">n</p>
          <p className="mt-1 font-mono text-2xl font-bold">{n}</p>
          <p className="mt-1 text-xs text-slate-500">
            {kind === 'starTriangle' || kind === 'descendingStarTriangle' ? '줄 수이자 최대 별 개수' : '가로 칸 수'}
          </p>
        </div>
        <div className="rounded-md border border-slate-200 bg-white p-3">
          <p className="font-mono text-xs font-bold text-slate-500">
            {kind === 'starTriangle' ? 'j<=i' : kind === 'descendingStarTriangle' ? 'j++ / k++' : 'm'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold">
            {kind === 'starTriangle' ? '핵심' : kind === 'descendingStarTriangle' ? '핵심' : m}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {kind === 'starTriangle'
              ? '줄마다 별 개수를 늘리는 조건'
              : kind === 'descendingStarTriangle'
                ? '공백은 늘리고 별은 줄이는 계산식'
                : '세로 줄 수'}
          </p>
        </div>
      </div>
    </div>
  )
}

function ApproachBlueprint({ step, kind }: { step: ApproachStep; kind: ProjectKind }) {
  const borderLines = [
    'for (int i = 0; i < m; i++) {',
    '    for (int j = 0; j < n; j++) {',
    '        if (i == 0 || i == m-1) {',
    '            if (j == 0 || j == n-1) print("+");',
    '            else print("-");',
    '        } else {',
    '            if (j == 0 || j == n-1) print("|");',
    '            else print(" ");',
    '        }',
    '    }',
    '    print("\\n");',
    '}',
  ]
  const starLines = [
    'for (int i = 0; i < m; i++) {',
    '    for (int j = 0; j < n; j++) {',
    '        print("*");',
    '    }',
    '    print("\\n");',
    '}',
  ]
  const starTriangleLines = [
    'for (i = 0; i < n; i++) {',
    '    for (j = 0; j <= i; j++) {',
    '        print("*");',
    '    }',
    '    print("\\n");',
    '}',
  ]
  const descendingStarTriangleLines = [
    'for (int i = 0; i < n; i++) {',
    '    for (int j = 0; j < i; j++) {',
    '        print(" ");',
    '    }',
    '    for (int k = 0; k < n - i; k++) {',
    '        print("*");',
    '    }',
    '    print("\\n");',
    '}',
  ]

  const borderActiveLinesByMode: Record<ApproachStep['mode'], number[]> = {
    target: [3, 4, 5, 6],
    coords: [1, 2],
    rows: [3],
    cols: [4, 7],
    inside: [8],
    loop: [1, 2, 10, 11],
    code: [3, 4, 5, 6, 7, 8, 9],
  }
  const starActiveLinesByMode: Record<ApproachStep['mode'], number[]> = {
    target: [1, 2, 3],
    coords: [1, 2],
    rows: [1],
    cols: [2, 3],
    inside: [5],
    loop: [1, 2, 3, 4, 5],
    code: [1, 2, 3, 4, 5, 6],
  }
  const starTriangleActiveLinesByMode: Record<ApproachStep['mode'], number[]> = {
    target: [1, 2, 3],
    coords: [1, 2],
    rows: [1],
    cols: [2, 3],
    inside: [2],
    loop: [1, 2, 3, 4, 5],
    code: [2],
  }
  const descendingStarTriangleActiveLinesByMode: Record<ApproachStep['mode'], number[]> = {
    target: [2, 3, 5, 6],
    coords: [1, 2, 5],
    rows: [1],
    cols: [2, 3],
    inside: [5, 6],
    loop: [1, 2, 3, 5, 6, 8],
    code: [2, 5],
  }

  const linesByKind = {
    border: borderLines,
    stars: starLines,
    starTriangle: starTriangleLines,
    descendingStarTriangle: descendingStarTriangleLines,
  }
  const activeLinesByKind = {
    border: borderActiveLinesByMode,
    stars: starActiveLinesByMode,
    starTriangle: starTriangleActiveLinesByMode,
    descendingStarTriangle: descendingStarTriangleActiveLinesByMode,
  }
  const lines = linesByKind[kind]
  const activeLines = activeLinesByKind[kind][step.mode]

  return (
    <section className="rounded-lg border border-slate-800 bg-[#101318] p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-200">풀이 설계 메모</h2>
        <span className="rounded-md bg-emerald-400/10 px-2 py-1 text-xs font-semibold text-emerald-300">
          {step.label}
        </span>
      </div>
      <pre className="overflow-x-auto rounded-md bg-[#0b0e13] py-3 text-[13px] leading-6 text-slate-300 sm:text-sm">
        {lines.map((line, index) => {
          const lineNumber = index + 1
          const isActive = activeLines.includes(lineNumber)
          return (
            <div
              key={`${lineNumber}-${line}`}
              className={`grid min-w-max grid-cols-[3rem_1fr] px-2 ${isActive ? 'active-code-line text-white' : ''}`}
            >
              <span className={`select-none pr-3 text-right ${isActive ? 'text-emerald-300' : 'text-slate-600'}`}>
                {lineNumber}
              </span>
              <code className="font-mono">{line}</code>
            </div>
          )
        })}
      </pre>
    </section>
  )
}

function ProjectDebugger({ project }: { project: Project }) {
  const steps = useMemo(() => createSteps(project), [project])
  const [stepIndex, setStepIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speedIndex, setSpeedIndex] = useState(1)
  const step = steps[stepIndex]
  const progress = Math.round((stepIndex / (steps.length - 1)) * 100)

  useEffect(() => {
    if (!isPlaying) return

    const timer = window.setInterval(() => {
      setStepIndex((current) => {
        if (current >= steps.length - 1) {
          setIsPlaying(false)
          return current
        }
        return current + 1
      })
    }, speedOptions[speedIndex].ms)

    return () => window.clearInterval(timer)
  }, [isPlaying, speedIndex, steps.length])

  const goPrevious = () => setStepIndex((current) => Math.max(0, current - 1))
  const goNext = () => setStepIndex((current) => Math.min(steps.length - 1, current + 1))
  const reset = () => {
    setIsPlaying(false)
    setStepIndex(0)
  }

  return (
    <main className="min-h-screen bg-[#eef2f5] text-slate-950">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-4 py-4 lg:px-6">
        <header className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap gap-3 text-sm font-semibold">
              <Link to="/" className="text-teal-700 hover:text-teal-800">프로젝트 목록</Link>
              <Link
                to="/proj/$slug/approach"
                params={{ slug: project.slug }}
                className="text-slate-500 hover:text-slate-800"
              >
                접근 방법
              </Link>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-normal sm:text-3xl">{project.title}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">{project.summary}</p>
          </div>
          <div className="grid grid-cols-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-center">
            <Metric label="현재 단계" value={`${stepIndex + 1}/${steps.length}`} />
            <Metric label="진행률" value={`${progress}%`} />
            <Metric label="입력값" value={formatMockInput(project)} />
          </div>
        </header>

        <section className="grid gap-4 xl:grid-cols-[minmax(420px,0.9fr)_minmax(560px,1.1fr)]">
          <CodePanel activeLine={step.line} lines={codeLinesByKind[project.kind]} />
          <div className="grid gap-4">
            <ControlPanel
              isPlaying={isPlaying}
              speedIndex={speedIndex}
              stepIndex={stepIndex}
              stepCount={steps.length}
              onPlayPause={() => setIsPlaying((current) => !current)}
              onPrevious={goPrevious}
              onNext={goNext}
              onReset={reset}
              onSpeedChange={setSpeedIndex}
              onScrub={(value) => {
                setIsPlaying(false)
                setStepIndex(value)
              }}
            />
            <StatePanel step={step} kind={project.kind} />
            <VisualizationPanel step={step} kind={project.kind} />
          </div>
        </section>
      </div>
    </main>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-[92px] border-r border-slate-200 px-4 py-3 last:border-r-0">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-bold text-slate-950">{value}</p>
    </div>
  )
}

function CodePanel({ activeLine, lines }: { activeLine: number; lines: string[] }) {
  return (
    <section className="rounded-lg border border-slate-800 bg-[#101318] p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-200">source.c</h2>
        <span className="rounded-md bg-emerald-400/10 px-2 py-1 text-xs font-semibold text-emerald-300">
          line {activeLine}
        </span>
      </div>
      <pre className="overflow-x-auto rounded-md bg-[#0b0e13] py-3 text-[13px] leading-6 text-slate-300 sm:text-sm">
        {lines.map((line, index) => {
          const lineNumber = index + 1
          const isActive = lineNumber === activeLine
          return (
            <div
              key={`${lineNumber}-${line}`}
              className={`grid min-w-max grid-cols-[3rem_1fr] px-2 ${isActive ? 'active-code-line text-white' : ''}`}
            >
              <span className={`select-none pr-3 text-right ${isActive ? 'text-emerald-300' : 'text-slate-600'}`}>
                {lineNumber}
              </span>
              <code className="font-mono">{line.replaceAll('\t', '    ') || ' '}</code>
            </div>
          )
        })}
      </pre>
    </section>
  )
}

function ControlPanel({
  isPlaying,
  speedIndex,
  stepIndex,
  stepCount,
  onPlayPause,
  onPrevious,
  onNext,
  onReset,
  onSpeedChange,
  onScrub,
}: {
  isPlaying: boolean
  speedIndex: number
  stepIndex: number
  stepCount: number
  onPlayPause: () => void
  onPrevious: () => void
  onNext: () => void
  onReset: () => void
  onSpeedChange: (value: number) => void
  onScrub: (value: number) => void
}) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button className="tool-button" type="button" onClick={onPrevious} aria-label="이전 단계">‹</button>
          <button className="tool-button min-w-24" type="button" onClick={onPlayPause}>
            {isPlaying ? '일시정지' : '재생'}
          </button>
          <button className="tool-button" type="button" onClick={onNext} aria-label="다음 단계">›</button>
          <button className="tool-button-secondary" type="button" onClick={onReset}>처음</button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-slate-600">속도</span>
          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            {speedOptions.map((option, index) => (
              <button
                key={option.label}
                type="button"
                className={`rounded-md px-3 py-1.5 text-sm font-semibold transition ${speedIndex === index ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-white'}`}
                onClick={() => onSpeedChange(index)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <input
        className="mt-4 h-2 w-full cursor-pointer accent-teal-600"
        type="range"
        min={0}
        max={stepCount - 1}
        value={stepIndex}
        onChange={(event) => onScrub(Number(event.target.value))}
        aria-label="실행 단계 이동"
      />
    </section>
  )
}

function StatePanel({ step, kind }: { step: Step; kind: ProjectKind }) {
  const variables = (() => {
    if (kind === 'starTriangle') {
      return [
        { name: 'n', value: step.n, meaning: '전체 줄 수' },
        { name: 'i', value: step.i ?? '-', meaning: '현재 줄' },
        { name: 'j', value: step.j ?? '-', meaning: '현재 별 번호' },
        {
          name: 'j<=i',
          value: step.i === null || step.j === null ? '-' : step.j <= step.i ? '참' : '거짓',
          meaning: '안쪽 반복 조건',
        },
      ]
    }

    if (kind === 'descendingStarTriangle') {
      return [
        { name: 'n', value: step.n, meaning: '전체 줄 수' },
        { name: 'i', value: step.i ?? '-', meaning: '현재 줄' },
        { name: 'j', value: step.j ?? '-', meaning: '공백 반복 변수' },
        { name: 'k', value: step.k ?? '-', meaning: '별 반복 변수' },
      ]
    }

    return [
      { name: 'n', value: step.n, meaning: '가로 칸 수' },
      { name: 'm', value: step.m, meaning: '세로 줄 수' },
      { name: 'i', value: step.i ?? '-', meaning: '현재 행' },
      { name: 'j', value: step.j ?? '-', meaning: '현재 열' },
    ]
  })()

  return (
    <section className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-bold text-slate-950">변수 현황</h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {variables.map((variable) => (
            <div key={variable.name} className="rounded-md border border-slate-200 bg-slate-50 p-3">
              <p className="font-mono text-xs font-bold text-teal-700">{variable.name}</p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-950">{variable.value}</p>
              <p className="mt-1 text-xs text-slate-500">{variable.meaning}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="relative rounded-lg border border-teal-200 bg-white p-4 shadow-sm">
        <div className="speech-bubble">
          <p className="text-xs font-bold uppercase tracking-wide text-teal-700">{step.loopLabel}</p>
          <h2 className="mt-1 text-lg font-bold text-slate-950">{step.title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{step.detail}</p>
        </div>
        <div className="mt-4 grid gap-2 text-sm">
          <InfoRow label="조건식" value={step.condition} />
          <InfoRow label="분기" value={step.branch} />
        </div>
      </div>
    </section>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3 rounded-md bg-slate-50 px-3 py-2">
      <span className="w-14 shrink-0 font-semibold text-slate-500">{label}</span>
      <span className="font-medium text-slate-800">{value}</span>
    </div>
  )
}

function VisualizationPanel({ step, kind }: { step: Step; kind: ProjectKind }) {
  return (
    <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-950">종이 좌표 시각화</h2>
          <span className="text-xs font-semibold text-slate-500">
            {kind === 'descendingStarTriangle' ? '행 i, 칸 col' : '행 i, 열 j'}
          </span>
        </div>
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `2rem repeat(${step.n}, minmax(1.75rem, 1fr))` }}
        >
          <div />
          {Array.from({ length: step.n }, (_, col) => (
            <div key={`col-${col}`} className="grid h-7 place-items-center text-xs font-semibold text-slate-500">
              {kind === 'descendingStarTriangle' ? `col=${col}` : `j=${col}`}
            </div>
          ))}
          {step.printed.map((row, rowIndex) => (
            <Fragment key={`row-${rowIndex}`}>
              <div key={`row-label-${rowIndex}`} className="grid h-8 place-items-center text-xs font-semibold text-slate-500">
                {kind === 'descendingStarTriangle' ? `i=${rowIndex}` : `i=${rowIndex}`}
              </div>
              {row.map((value, colIndex) => {
                const isCurrent = step.currentCell?.row === rowIndex && step.currentCell.col === colIndex
                return (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`grid h-8 min-w-8 place-items-center rounded-md border font-mono text-sm font-bold transition ${
                      isCurrent
                        ? 'current-cell border-teal-500 bg-teal-100 text-teal-900'
                        : value
                          ? 'border-slate-300 bg-slate-100 text-slate-800'
                          : 'border-dashed border-slate-200 bg-white text-slate-300'
                    }`}
                  >
                    {value === ' ' ? '·' : value || ''}
                  </div>
                )
              })}
            </Fragment>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-900 bg-[#11151b] p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-100">출력 화면</h2>
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]" />
        </div>
        <pre className="min-h-48 whitespace-pre-wrap rounded-md bg-black px-4 py-3 font-mono text-base leading-7 text-emerald-200">
          {step.output}
          <span className="terminal-cursor"> </span>
        </pre>
        <div className="mt-4 rounded-md border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm leading-6 text-slate-300">
          출력은 <span className="font-mono text-emerald-200">printf</span>가 실행될 때마다 한 글자씩 늘어난다.
          <span className="font-mono text-emerald-200"> printf(&quot;\n&quot;)</span>은 화면에 보이는 다음 줄 이동을 만든다.
        </div>
      </div>
    </section>
  )
}

export default App
