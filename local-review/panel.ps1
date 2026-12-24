param([string]$StateFile)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
Add-Type -AssemblyName System.Windows.Forms,System.Drawing
[Windows.Forms.Application]::EnableVisualStyles()
$form = [Windows.Forms.Form]::new()
$form.Text = 'MariaViVi · 本地审核'
$form.ClientSize = [Drawing.Size]::new(360,515)
$form.Font = [Drawing.Font]::new('Microsoft YaHei UI',10)
$form.BackColor = [Drawing.Color]::WhiteSmoke
$form.FormBorderStyle = 'FixedSingle'
$form.MaximizeBox = $false
$form.StartPosition = 'Manual'
$area = [Windows.Forms.Screen]::PrimaryScreen.WorkingArea
$form.Location = [Drawing.Point]::new(($area.Right - 400),($area.Top + 35))
function New-PanelElement($Kind,$Text,$X,$Y,$Width,$Height) {
  $c = New-Object "System.Windows.Forms.$Kind"
  $c.SetBounds($X,$Y,$Width,$Height)
  $c.Text = $Text
  $form.Controls.Add($c)
  return $c
}
$state = Get-Content -LiteralPath $StateFile -Raw | ConvertFrom-Json
$title=New-PanelElement Label '本地预览与审核' 18 16 315 36
$title.Font=[Drawing.Font]::new('Microsoft YaHei UI',15,[Drawing.FontStyle]::Bold)
$status=New-PanelElement Label '' 20 56 325 46
$status.ForeColor=[Drawing.Color]::DarkSlateGray
$pages=New-PanelElement ComboBox '' 20 108 234 32
$pages.DropDownStyle='DropDownList'
$names=@{'/'='导航首页';'/calculator/'='API 费用计算器';'/food/fanqietang/'='海底捞番茄汤';'/food/laoxiangji/'='老乡鸡食谱';'/food/howtocook/'='程序员做饭指南'}
foreach($url in $state.pages){[void]$pages.Items.Add(($names[$url] ?? $url))}
$pages.SelectedIndex=0
$open=New-PanelElement Button '打开' 260 105 80 34
$mobile=New-PanelElement Button '手机尺寸' 20 153 100 38
$desktop=New-PanelElement Button '电脑尺寸' 130 153 100 38
$refresh=New-PanelElement Button '刷新文件' 240 153 100 38
[void](New-PanelElement Label '审核备注' 20 212 210 26)
$note=New-PanelElement TextBox '' 20 240 320 107
$note.Multiline=$true
$note.ScrollBars='Vertical'
$revise=New-PanelElement Button '需要修改' 20 363 153 44
$pass=New-PanelElement Button '审核通过' 185 363 155 44
$pass.BackColor=[Drawing.Color]::FromArgb(24,80,63)
$pass.ForeColor=[Drawing.Color]::White
$history=New-PanelElement Button '查看本机记录' 20 420 320 35
[void](New-PanelElement Label '仅保存本机记录，不会提交、构建或发布。' 20 473 328 32)
function Send-ReviewCommand($Action){
  $msg=@{action=$Action;route=$state.pages[$pages.SelectedIndex];note=$note.Text}
  [Console]::WriteLine(($msg | ConvertTo-Json -Compress))
}
$open.Add_Click({Send-ReviewCommand 'open'})
$mobile.Add_Click({Send-ReviewCommand 'mobile'})
$desktop.Add_Click({Send-ReviewCommand 'desktop'})
$refresh.Add_Click({Send-ReviewCommand 'refresh'})
$revise.Add_Click({Send-ReviewCommand 'revise'})
$pass.Add_Click({Send-ReviewCommand 'pass'})
$history.Add_Click({
  if(Test-Path -LiteralPath $state.log){
    $lines=foreach($line in (Get-Content -LiteralPath $state.log -Tail 100)){
      $r=$line | ConvertFrom-Json
      $result=if($r.action -eq 'pass'){'通过'}else{'需修改'}
      "$($r.date)  $result  $($r.snapshot.Substring(0,10))  $([Uri]::UnescapeDataString($r.page))  $($r.note)"
    }
    [void][Windows.Forms.MessageBox]::Show(($lines -join "`n"),'本机审核记录')
  }else{[void][Windows.Forms.MessageBox]::Show('暂无记录')}
})
$timer=[Windows.Forms.Timer]::new()
$timer.Interval=500
$timer.Add_Tick({
  try {
    $s=Get-Content -LiteralPath $StateFile -Raw | ConvertFrom-Json
    $status.Text="$($s.message)`n版本  $($s.id)"
  }catch{}
})
$timer.Start()
[Windows.Forms.Application]::Run($form)
$timer.Dispose()
