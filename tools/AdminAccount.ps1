param(
    [Parameter(Mandatory=$true)][uri]$Origin,
    [ValidateSet('List','Create','Enable','Disable')][string]$Action='List',
    [string]$AccountName,
    [long]$AccountId,
    [switch]$DevelopmentLocalhost
)
$ErrorActionPreference='Stop'
$localAddress=$Origin.Host -in @('localhost','127.0.0.1','::1')
if($Origin.Scheme -ne 'https' -and -not($DevelopmentLocalhost -and $localAddress -and $Origin.Scheme -eq 'http')) { throw 'HTTPS is required.' }
if($Origin.AbsolutePath -ne '/' -or $Origin.UserInfo -or $Origin.Query -or $Origin.Fragment) { throw 'Specify an origin without path, credentials or query.' }
$base=$Origin.AbsoluteUri.TrimEnd('/')+'/api'
$session=New-Object Microsoft.PowerShell.Commands.WebRequestSession
$credentials=Get-Credential -Message 'Enter the administrator account; change its initial password in the application first.'
$headers=@{}
try {
    $csrf=Invoke-RestMethod -Uri ($base+'/auth/csrf') -WebSession $session
    $headers['X-XSRF-TOKEN']=$csrf.token
    $body=@{username=$credentials.UserName;password=$credentials.GetNetworkCredential().Password} | ConvertTo-Json -Compress
    $login=Invoke-RestMethod -Method Post -Uri ($base+'/authenticate') -WebSession $session -Headers $headers -ContentType 'application/json' -Body ([System.Text.Encoding]::UTF8.GetBytes($body))
    $body=$null
    if($login.mustChangePassword) { throw 'Change the initial password in the application before using administration commands.' }
    $headers['Authorization']='Bearer '+$login.accessToken
    switch($Action) {
        'List' { $result=Invoke-RestMethod -Uri ($base+'/admin/company-users') -WebSession $session -Headers $headers }
        'Create' {
            if(-not $AccountName) { throw 'AccountName is required.' }
            $securePassword=Read-Host 'Initial password (12-64 characters, at most 72 UTF-8 bytes)' -AsSecureString
            $temporaryCredential=New-Object System.Management.Automation.PSCredential($AccountName,$securePassword)
            $body=@{username=$AccountName;password=$temporaryCredential.GetNetworkCredential().Password} | ConvertTo-Json -Compress
            $result=Invoke-RestMethod -Method Post -Uri ($base+'/admin/company-users') -WebSession $session -Headers $headers -ContentType 'application/json' -Body ([System.Text.Encoding]::UTF8.GetBytes($body))
            $body=$null
        }
        default {
            if($AccountId -le 0) { throw 'A positive AccountId is required.' }
            $body=@{enabled=($Action -eq 'Enable')} | ConvertTo-Json -Compress
            $result=Invoke-RestMethod -Method Patch -Uri ($base+'/admin/company-users/'+$AccountId+'/status') -WebSession $session -Headers $headers -ContentType 'application/json' -Body $body
        }
    }
    $result | Select-Object userId,username,role,enabled,mustChangePassword
} finally {
    try { Invoke-RestMethod -Method Post -Uri ($base+'/logout') -WebSession $session -Headers $headers | Out-Null } catch { Write-Warning 'Logout could not be confirmed; the session expires within 24 hours.' }
    $body=$null; $login=$null; $credentials=$null; $temporaryCredential=$null; $headers.Clear()
}
