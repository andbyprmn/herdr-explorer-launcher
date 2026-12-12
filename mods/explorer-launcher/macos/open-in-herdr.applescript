-- Open the folder shown in the front Finder window as a new Herdr tab.
-- With no Finder window open it uses the home folder.

set homePath to POSIX path of (path to home folder)
set folderPath to homePath
try
	tell application "Finder"
		if (count of Finder windows) > 0 then
			set folderPath to POSIX path of ((target of front Finder window) as alias)
		end if
	end tell
end try

set launcher to homePath & ".local/bin/herdr-open"
do shell script (quoted form of launcher) & " " & (quoted form of folderPath)
