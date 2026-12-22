The point of the LLM integration is to provide shortened summaries of votes and other relevant site information.

My proposed pipeline is:

A new document enters the database OR User enters/requests a page where LLM integration is desired -> call firebase function (with doc ID) -> 
firebase parses relevant document into a slightly shortened, concise text package (containing only relevant text)-> 
package is sent to Claude API (thinking Haiku 5.5 right now, perhaps Haiku 5.6 soon !?) -> API sends json formatted output ->
store that json in the firebase database -> model/website requests that information -> website displays the information.


So it will automatically generate summaries for new documents, but for older docs where the summary hasn't been created yet, there will be a buffer/waiting for only the summaryx