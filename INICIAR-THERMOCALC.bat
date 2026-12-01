@echo off
setlocal EnableExtensions DisableDelayedExpansion

rem Localiza a pasta que contem package.json.
set "ROOT=%~dp0"
if exist "%ROOT%package.json" goto found
if exist "%ROOT%Calculadora_Termica\package.json" set "ROOT=%ROOT%Calculadora_Termica\"
if exist "%ROOT%package.json" goto found

echo ERRO: package.json nao foi encontrado.
echo.
echo Extraia a pasta Calculadora_Termica inteira e execute este arquivo dentro dela.
echo Pasta procurada: %ROOT%
pause
exit /b 1

:found
pushd "%ROOT%"
if errorlevel 1 (
  echo ERRO: nao foi possivel acessar a pasta do projeto.
  echo Pasta: %ROOT%
  pause
  exit /b 1
)

echo ================================================
echo        ThermoCalc - Inicializacao local
echo ================================================
echo Pasta do projeto: %CD%
echo.

where node.exe >nul 2>nul
if errorlevel 1 (
  echo ERRO: Node.js nao foi encontrado.
  echo Instale a versao LTS em https://nodejs.org/ e execute este arquivo novamente.
  pause
  popd
  exit /b 1
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo ERRO: npm nao foi encontrado. Reinstale o Node.js.
  pause
  popd
  exit /b 1
)

if not exist "node_modules\vite\bin\vite.js" (
  echo Primeira execucao: instalando dependencias...
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo ERRO: nao foi possivel instalar as dependencias.
    echo Verifique a internet e tente novamente.
    pause
    popd
    exit /b 1
  )
)

echo.
echo Dependencias OK. Iniciando o servidor local...
echo O navegador sera aberto automaticamente.
echo Para encerrar, pressione Ctrl+C nesta janela.
echo.

rem Nao usamos o comando de espera legado: em algumas instalacoes o Git adiciona uma
rem ferramenta Unix com o mesmo nome ao PATH. O navegador pode aguardar
rem brevemente enquanto o Vite inicia.
start "" "http://localhost:5173/CargaTermica?preview=1"
call npm.cmd run dev -- --host 127.0.0.1

popd
pause
